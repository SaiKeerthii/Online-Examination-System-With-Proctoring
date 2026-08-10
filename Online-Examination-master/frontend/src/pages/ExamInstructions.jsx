import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { attemptApi, examApi, questionApi } from '../services/api'

export default function ExamInstructions() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const [exam, setExam] = useState(null)
  const [questionCount, setQuestionCount] = useState(0)
  const [existing, setExisting] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [examData, questions, attempts] = await Promise.all([
          examApi.get(examId),
          questionApi.list(examId),
          attemptApi.list({ examId }),
        ])
        setExam(examData)
        setQuestionCount(questions.length)
        const completed = attempts.find((a) => a.examId === examId && a.submittedAt)
        setExisting(completed || null)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [examId])

  if (loading) {
    return (
      <Layout title="Loading...">
        <p className="muted">Loading exam details...</p>
      </Layout>
    )
  }

  if (!exam) {
    return (
      <Layout title="Exam not found">
        <p className="empty-state">{error || 'This exam does not exist.'}</p>
      </Layout>
    )
  }

  if (existing) {
    return (
      <Layout title="Already completed">
        <div className="panel narrow center-text">
          <h2>You already completed this exam</h2>
          <p className="muted">
            Score: {existing.score}/{existing.totalMarks}
          </p>
          <Link to={`/results/${existing.id}`} className="btn btn-primary">
            View result
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Exam instructions">
      <section className="page-section narrow">
        <div className="panel">
          <h2>{exam.title}</h2>
          <p className="exam-desc">{exam.description}</p>

          <ul className="info-list">
            <li><strong>Duration:</strong> {exam.duration} minutes</li>
            <li><strong>Questions:</strong> {questionCount}</li>
            <li><strong>Total marks:</strong> {exam.totalMarks}</li>
          </ul>

          <div className="rules-box">
            <h3>Proctoring rules</h3>
            <ul>
              <li>Webcam access is required (you may continue if denied, but it will be flagged).</li>
              <li>Exam runs in fullscreen mode.</li>
              <li>Do not switch tabs or minimize the browser.</li>
              <li>Copy, paste, and right-click are disabled.</li>
              <li>The exam auto-submits when the timer reaches zero.</li>
            </ul>
          </div>

          <div className="form-actions">
            <Link to="/student" className="btn btn-ghost">
              Back
            </Link>
            <button
              type="button"
              className="btn btn-primary"
              disabled={questionCount === 0}
              onClick={() => navigate(`/exam/${examId}/take`)}
            >
              I understand — Start exam
            </button>
          </div>
          {questionCount === 0 && (
            <p className="form-error">This exam has no questions yet.</p>
          )}
        </div>
      </section>
    </Layout>
  )
}
