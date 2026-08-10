import { useCallback, useEffect, useRef, useState } from 'react'
import { useFaceDetection } from './useFaceDetection'

const ALERT_COOLDOWN_MS = 3000
const FULLSCREEN_POLL_MS = 400

function isFullscreenActive() {
  return !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement
  )
}

const FULLSCREEN_EVENTS = [
  'fullscreenchange',
  'webkitfullscreenchange',
  'mozfullscreenchange',
  'MSFullscreenChange',
]

export function useProctoring({ enabled, onEvent }) {
  const [warnings, setWarnings] = useState([])
  const [activeAlert, setActiveAlert] = useState(null)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [webcamOk, setWebcamOk] = useState(false)
  const [faceCount, setFaceCount] = useState(0)
  const [faceScanReady, setFaceScanReady] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const lastAlertRef = useRef({})
  const wasFullscreenRef = useRef(false)

  const triggerAlert = useCallback(
    (message, type, severity = 'warning') => {
      const now = Date.now()
      const key = type
      const onCooldown = now - (lastAlertRef.current[key] || 0) < ALERT_COOLDOWN_MS

      onEvent?.({ type, message, timestamp: new Date().toISOString() })

      if (onCooldown && severity !== 'critical') return

      if (!onCooldown) lastAlertRef.current[key] = now

      const entry = { id: `${type}-${now}`, message, type, severity }
      setActiveAlert(entry)
      if (!onCooldown) {
        setWarnings((prev) => [entry, ...prev].slice(0, 10))
      }
    },
    [onEvent],
  )

  const dismissAlert = useCallback(() => setActiveAlert(null), [])

  const onFaceViolation = useCallback(
    (event) => {
      triggerAlert(event.message, event.type, event.severity || 'critical')
    },
    [triggerAlert],
  )

  const handleFaceCountChange = useCallback((count) => {
    if (count === -1) {
      setFaceScanReady(false)
      return
    }
    setFaceScanReady(true)
    setFaceCount(count)
  }, [])

  useFaceDetection({
    videoRef,
    enabled: enabled && webcamOk,
    onViolation: onFaceViolation,
    onFaceCountChange: handleFaceCountChange,
  })

  const enterFullscreen = useCallback(async () => {
    try {
      const el = document.documentElement
      if (el.requestFullscreen) await el.requestFullscreen()
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen()
      else if (el.mozRequestFullScreen) await el.mozRequestFullScreen()
      setFullscreen(true)
      wasFullscreenRef.current = true
    } catch {
      triggerAlert(
        'Could not enter fullscreen. Click the button to return to fullscreen.',
        'fullscreen_denied',
        'critical',
      )
      setFullscreen(false)
    }
  }, [triggerAlert])

  const startWebcam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.muted = true
        await videoRef.current.play()
      }
      setWebcamOk(true)
      onEvent?.({ type: 'webcam_started', timestamp: new Date().toISOString() })
    } catch {
      setWebcamOk(false)
      triggerAlert(
        'Webcam access denied! Exam continues but this violation is recorded.',
        'webcam_denied',
        'critical',
      )
    }
  }, [triggerAlert, onEvent])

  const stopWebcam = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
  }, [])

  const handleFullscreenExit = useCallback(() => {
    triggerAlert(
      'You left fullscreen (ESC or browser exit)! This is a proctoring violation. Return to fullscreen now.',
      'fullscreen_exit',
      'critical',
    )
  }, [triggerAlert])

  useEffect(() => {
    if (!enabled) return undefined

    const syncFullscreen = () => {
      const isFs = isFullscreenActive()
      setFullscreen(isFs)

      if (wasFullscreenRef.current && !isFs) {
        handleFullscreenExit()
      }
      wasFullscreenRef.current = isFs
    }

    syncFullscreen()

    const onVisibility = () => {
      if (document.hidden) {
        setTabSwitches((n) => n + 1)
        triggerAlert(
          'Tab switch detected! Return to the exam immediately. This has been logged.',
          'tab_switch',
          'critical',
        )
      }
    }

    const onWindowBlur = () => {
      triggerAlert(
        'Window focus lost! Do not switch applications during the exam.',
        'window_blur',
        'warning',
      )
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        triggerAlert(
          'ESC key pressed! Leaving fullscreen is not allowed during the exam.',
          'esc_pressed',
          'critical',
        )
        setTimeout(syncFullscreen, 100)
      }

      const key = e.key.toLowerCase()
      const blocked =
        (e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a', 'p', 's'].includes(key)
      const devTools = e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'i')

      if (blocked || devTools) {
        e.preventDefault()
        e.stopPropagation()
        const action =
          key === 'c'
            ? 'Copy'
            : key === 'v'
              ? 'Paste'
              : key === 'x'
                ? 'Cut'
                : 'This action'
        triggerAlert(
          `${action} is blocked during the exam! Do not copy or paste.`,
          'copy_paste_blocked',
          'critical',
        )
      }
    }

    const blockClipboard = (e) => {
      e.preventDefault()
      triggerAlert('Copy/paste is not allowed during the exam!', 'clipboard_blocked', 'critical')
    }

    const blockContext = (e) => {
      e.preventDefault()
      triggerAlert('Right-click is disabled during the exam.', 'context_menu_blocked', 'warning')
    }

    const blockDrag = (e) => e.preventDefault()

    FULLSCREEN_EVENTS.forEach((ev) => document.addEventListener(ev, syncFullscreen))
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('blur', onWindowBlur)
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('copy', blockClipboard, true)
    document.addEventListener('cut', blockClipboard, true)
    document.addEventListener('paste', blockClipboard, true)
    document.addEventListener('contextmenu', blockContext)
    document.addEventListener('dragstart', blockDrag)

    const pollId = setInterval(syncFullscreen, FULLSCREEN_POLL_MS)

    return () => {
      clearInterval(pollId)
      FULLSCREEN_EVENTS.forEach((ev) => document.removeEventListener(ev, syncFullscreen))
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('blur', onWindowBlur)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('copy', blockClipboard, true)
      document.removeEventListener('cut', blockClipboard, true)
      document.removeEventListener('paste', blockClipboard, true)
      document.removeEventListener('contextmenu', blockContext)
      document.removeEventListener('dragstart', blockDrag)
      if (isFullscreenActive()) {
        document.exitFullscreen?.().catch(() => {})
      }
      stopWebcam()
    }
  }, [enabled, triggerAlert, stopWebcam, handleFullscreenExit])

  return {
    videoRef,
    warnings,
    activeAlert,
    dismissAlert,
    tabSwitches,
    fullscreen,
    webcamOk,
    faceCount,
    faceScanReady,
    enterFullscreen,
    startWebcam,
    stopWebcam,
  }
}
