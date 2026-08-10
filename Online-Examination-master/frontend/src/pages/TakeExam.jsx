import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Timer from '../components/Timer'
import QuestionCard from '../components/QuestionCard'
import ProctorPanel from '../components/ProctorPanel'
import ProctorAlert from '../components/ProctorAlert'
import ProctorFullscreenBlocker from '../components/ProctorFullscreenBlocker'
import { useProctoring } from '../hooks/useProctoring'
import { attemptApi } from '../services/api'

export default function TakeExam() {
  const { examId } = useParams()
  const navigate = useNavigate()

  const [exam, setExam] = useState(null)
  const [questions, setQuestions] = useState([])
  const [attemptId, setAttemptId] = useState(null)
  const [answers, setAnswers] = useState({})
  const [proctorLogs, setProctorLogs] = useState([])
  const [started, setStarted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [loadError, setLoadError] = useState('')

  const onProctorEvent = useCallback((event) => {
    setProctorLogs((prev) => [...prev, event])
  }, [])

  const {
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
  } = useProctoring({ enabled: started, onEvent: onProctorEvent })

  useEffect(() => {
    let active = true

    async function init() {
      try {
        const data = await attemptApi.start(examId)
        if (!active) return

        if (!data.questions?.length) {
          navigate(`/exam/${examId}/instructions`)
          return
        }

        setExam(data.exam)
        setQuestions(data.questions)
        setAttemptId(data.attempt.id)
        if (active) setStarted(true)

        await startWebcam()
        await enterFullscreen()
      } catch (err) {
        if (err.status === 409 && err.data?.attemptId) {
          navigate(`/results/${err.data.attemptId}`)
          return
        }
        setLoadError(err.message)
      }
    }

    init()
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId])

  const handleSelect = (questionId, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }))
  }

  const submitExam = useCallback(async () => {
    if (submitting || !attemptId) return
    setSubmitting(true)
    try {
      const result = await attemptApi.submit(attemptId, {
        answers,
        proctorLogs,
      })
      navigate(`/results/${result.id}`)
    } catch (err) {
      setLoadError(err.message)
      setSubmitting(false)
    }
  }, [submitting, attemptId, answers, proctorLogs, navigate])

  if (loadError) {
    return (
      <div className="page-center">
        <p className="form-error">{loadError}</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/student')}>
          Back to dashboard
        </button>
      </div>
    )
  }

  if (!exam) {
    return (
      <div className="page-center">
        <p className="muted">Preparing exam...</p>
      </div>
    )
  }

  const answeredCount = Object.keys(answers).length

  return (
    <div className="exam-room">
      <ProctorAlert alert={activeAlert} onDismiss={dismissAlert} />

      {started && !fullscreen && (
        <ProctorFullscreenBlocker onEnterFullscreen={enterFullscreen} />
      )}

      <header className="exam-room-header">
        <div>
          <h1>{exam.title}</h1>
          <p className="muted">
            {answeredCount}/{questions.length} answered
          </p>
        </div>
        <Timer durationMinutes={exam.duration} running={started} onExpire={submitExam} />
        <button
          type="button"
          className="btn btn-primary"
          onClick={submitExam}
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit exam'}
        </button>
      </header>

      <div className="exam-room-body">
        <div className="questions-column">
          {questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={i}
              selected={answers[q.id]}
              onSelect={handleSelect}
              disabled={submitting}
            />
          ))}
        </div>

        <ProctorPanel
          videoRef={videoRef}
          warnings={warnings}
          tabSwitches={tabSwitches}
          fullscreen={fullscreen}
          webcamOk={webcamOk}
          faceCount={faceCount}
          faceScanReady={faceScanReady}
        />
      </div>
    </div>
  )
}
