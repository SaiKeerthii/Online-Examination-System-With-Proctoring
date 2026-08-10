import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { attemptApi, examApi } from '../services/api'

export default function StudentDashboard() {
  const [exams, setExams] = useState([])
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [examList, attemptList] = await Promise.all([
          examApi.list(),
          attemptApi.list(),
        ])
        setExams(examList)
        setAttempts(attemptList)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getAttempt = (examId) =>
    attempts.find((a) => a.examId === examId && a.submittedAt)

  if (loading) {
    return (
      <Layout title="Student Dashboard">
        <p className="muted">Loading exams...</p>
      </Layout>
    )
  }

  return (
    <Layout title="Student Dashboard">
      {error && <p className="form-error">{error}</p>}

      <section className="page-section">
        <div className="section-head">
          <div>
            <h2>Available exams</h2>
            <p className="muted">Select an exam to begin. Proctoring will be enabled.</p>
          </div>
        </div>

        <div className="card-grid">
          {exams.length === 0 && (
            <p className="empty-state">No published exams yet. Check back later.</p>
          )}
          {exams.map((exam) => {
            const attempt = getAttempt(exam.id)
            const completed = !!attempt?.submittedAt

            return (
              <article key={exam.id} className="exam-card">
                <div className="exam-card-top">
                  <h3>{exam.title}</h3>
                  {completed && <span className="badge badge-success">Completed</span>}
                </div>
                <p className="exam-desc">{exam.description}</p>
                <ul className="exam-meta">
                  <li>{exam.duration} min</li>
                  <li>{exam.totalMarks} marks</li>
                </ul>
                <div className="exam-card-actions">
                  {completed ? (
                    <Link to={`/results/${attempt.id}`} className="btn btn-secondary">
                      View result
                    </Link>
                  ) : (
                    <Link to={`/exam/${exam.id}/instructions`} className="btn btn-primary">
                      Start exam
                    </Link>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {attempts.length > 0 && (
        <section className="page-section">
          <h2>Your attempts</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Score</th>
                  <th>Tab switches</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => {
                  const exam = exams.find((e) => e.id === a.examId)
                  return (
                    <tr key={a.id}>
                      <td>{exam?.title || a.examId}</td>
                      <td>
                        {a.score}/{a.totalMarks}
                      </td>
                      <td>{a.proctorLogs?.filter((l) => l.type === 'tab_switch').length || 0}</td>
                      <td>{new Date(a.submittedAt).toLocaleDateString()}</td>
                      <td>
                        <Link to={`/results/${a.id}`}>Details</Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </Layout>
  )
}
