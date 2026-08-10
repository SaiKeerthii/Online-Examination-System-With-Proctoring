import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { attemptApi, examApi } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Results() {
  const { attemptId } = useParams()
  const { user } = useAuth()
  const [attempt, setAttempt] = useState(null)
  const [examTitle, setExamTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await attemptApi.get(attemptId)
        setAttempt(data)
        try {
          const exam = await examApi.get(data.examId)
          setExamTitle(exam.title)
        } catch {
          setExamTitle('')
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [attemptId])

  if (loading) {
    return (
      <Layout title="Loading result">
        <p className="muted">Loading...</p>
      </Layout>
    )
  }

  if (!attempt) {
    return (
      <Layout title="Result not found">
        <p className="empty-state">{error || 'Attempt not found.'}</p>
      </Layout>
    )
  }

  const isOwner = user.id === attempt.studentId
  const isTeacher = user.role === 'teacher'
  if (!isOwner && !isTeacher) {
    return (
      <Layout title="Access denied">
        <p className="empty-state">You cannot view this result.</p>
      </Layout>
    )
  }

  const percent = Math.round((attempt.score / attempt.totalMarks) * 100)
  const passed = percent >= 50
  const tabSwitches = attempt.proctorLogs?.filter((l) => l.type === 'tab_switch').length || 0
  const multipleFaces = attempt.proctorLogs?.filter((l) => l.type === 'multiple_faces').length || 0
  const noFaceEvents = attempt.proctorLogs?.filter((l) => l.type === 'no_face').length || 0
  const clipboardViolations = attempt.proctorLogs?.filter((l) =>
    ['copy_paste_blocked', 'clipboard_blocked'].includes(l.type),
  ).length || 0

  return (
    <Layout title="Exam result">
      <section className="page-section narrow">
        <div className="result-hero panel">
          <p className="muted">{examTitle}</p>
          <h2 className={`result-score ${passed ? 'pass' : 'fail'}`}>
            {attempt.score} / {attempt.totalMarks}
          </h2>
          <p>{percent}% — {passed ? 'Passed' : 'Needs improvement'}</p>
          {isTeacher && (
            <p className="muted">Student: {attempt.studentName || attempt.studentId}</p>
          )}
        </div>

        <div className="panel">
          <h3>Proctoring summary</h3>
          <ul className="info-list">
            <li><strong>Tab switches:</strong> {tabSwitches}</li>
            <li><strong>Multiple persons detected:</strong> {multipleFaces}</li>
            <li><strong>Face not visible:</strong> {noFaceEvents}</li>
            <li><strong>Copy/paste attempts:</strong> {clipboardViolations}</li>
            <li>
              <strong>Total proctor events:</strong> {attempt.proctorLogs?.length || 0}
            </li>
            <li>
              <strong>Submitted:</strong>{' '}
              {new Date(attempt.submittedAt).toLocaleString()}
            </li>
          </ul>
          {(tabSwitches > 0 || multipleFaces > 0 || noFaceEvents > 0 || clipboardViolations > 0) && (
            <p className="form-error soft">
              Integrity flags recorded during this exam. Review proctor log for details.
            </p>
          )}
        </div>

        <div className="panel">
          <h3>Answer review</h3>
          {attempt.review?.map((q, i) => (
            <article key={q.questionId || i} className="review-item">
              <p>
                <strong>Q{i + 1}.</strong> {q.text}
              </p>
              <p className={q.correct ? 'text-success' : 'text-danger'}>
                Your answer: {q.selected !== undefined ? q.options[q.selected] : 'Not answered'}
                {q.correct ? ' ✓' : ` ✗ (Correct: ${q.options[q.correctIndex]})`}
              </p>
            </article>
          ))}
        </div>

        <div className="form-actions">
          {user.role === 'student' ? (
            <Link to="/student" className="btn btn-primary">
              Back to dashboard
            </Link>
          ) : (
            <Link to={`/teacher/exam/${attempt.examId}/attempts`} className="btn btn-primary">
              Back to attempts
            </Link>
          )}
        </div>
      </section>
    </Layout>
  )
}
