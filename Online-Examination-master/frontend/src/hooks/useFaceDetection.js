import { useEffect, useRef } from 'react'

const SCAN_INTERVAL_MS = 1000
const COOLDOWN_MS = 4000
const MODEL_URL = '/models'

export function useFaceDetection({ videoRef, enabled, onViolation, onFaceCountChange }) {
  const faceApiRef = useRef(null)
  const nativeDetectorRef = useRef(null)
  const modeRef = useRef(null)
  const readyRef = useRef(false)
  const lastAlertRef = useRef({})
  const faceCountRef = useRef(0)
  const onViolationRef = useRef(onViolation)
  const onFaceCountChangeRef = useRef(onFaceCountChange)

  onViolationRef.current = onViolation
  onFaceCountChangeRef.current = onFaceCountChange

  useEffect(() => {
    if (!enabled) return undefined

    let cancelled = false
    let intervalId = null

    function canAlert(type) {
      const now = Date.now()
      if (now - (lastAlertRef.current[type] || 0) < COOLDOWN_MS) return false
      lastAlertRef.current[type] = now
      return true
    }

    function reportViolation(type, message, severity = 'critical') {
      if (!canAlert(type)) return
      onViolationRef.current?.({ type, message, severity })
    }

    function updateCount(count) {
      faceCountRef.current = count
      onFaceCountChangeRef.current?.(count)

      if (count > 1) {
        reportViolation(
          'multiple_faces',
          `Multiple persons detected (${count} faces)! Only you should be in the frame.`,
        )
      } else if (count === 0) {
        reportViolation('no_face', 'No face detected! Stay in front of the camera at all times.')
      }
    }

    async function waitForVideo(video) {
      for (let i = 0; i < 30; i++) {
        if (video.readyState >= 2 && video.videoWidth > 0) return
        await new Promise((r) => setTimeout(r, 200))
      }
    }

    async function initDetector() {
      if (modeRef.current) return modeRef.current

      if ('FaceDetector' in window) {
        try {
          nativeDetectorRef.current = new window.FaceDetector({
            maxDetectedFaces: 5,
            fastMode: false,
          })
          modeRef.current = 'native'
          return modeRef.current
        } catch {
          // fall through
        }
      }

      const faceapi = await import('@vladmandic/face-api')
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
      faceApiRef.current = faceapi
      modeRef.current = 'faceapi'
      return modeRef.current
    }

    async function scanFaces() {
      const video = videoRef.current
      if (!video || !readyRef.current || cancelled) return

      await waitForVideo(video)
      if (cancelled || video.videoWidth === 0) return

      try {
        let count = 0

        if (modeRef.current === 'native' && nativeDetectorRef.current) {
          const faces = await nativeDetectorRef.current.detect(video)
          count = faces.length
        } else if (modeRef.current === 'faceapi' && faceApiRef.current) {
          const faceapi = faceApiRef.current
          const faces = await faceapi.detectAllFaces(
            video,
            new faceapi.TinyFaceDetectorOptions({
              inputSize: 512,
              scoreThreshold: 0.2,
            }),
          )
          count = faces.length
        }

        if (cancelled) return
        updateCount(count)
      } catch (err) {
        console.warn('Face scan error:', err)
      }
    }

    async function start() {
      try {
        onFaceCountChangeRef.current?.(-1)
        await initDetector()
        readyRef.current = true
        if (cancelled) return
        await scanFaces()
        intervalId = setInterval(scanFaces, SCAN_INTERVAL_MS)
      } catch (err) {
        console.error('Face detection init failed:', err)
        onViolationRef.current?.({
          type: 'face_detection_unavailable',
          message: 'Face scan could not load. Please refresh and allow camera access.',
          severity: 'warning',
        })
        onFaceCountChangeRef.current?.(0)
      }
    }

    start()

    return () => {
      cancelled = true
      if (intervalId) clearInterval(intervalId)
    }
  }, [enabled, videoRef])

  return { getFaceCount: () => faceCountRef.current }
}
