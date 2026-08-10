import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { examApi } from '../services/api'

export default function TeacherDashboard() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await examApi.list()
        setExams(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <Layout title="Teacher Dashboard">
        <p className="muted">Loading exams...</p>
      </Layout>
    )
  }

  return (
    <Layout title="Teacher Dashboard">
      {error && <p className="form-error">{error}</p>}

      <section className="page-section">
        <div className="section-head">
          <div>
            <h2>Your exams</h2>
            <p className="muted">Create exams, add questions, and review student attempts.</p>
          </div>
          <Link to="/teacher/create-exam" className="btn btn-primary">
            + Create exam
          </Link>
        </div>

        <div className="card-grid">
          {exams.length === 0 && (
            <p className="empty-state">No exams yet. Create your first exam.</p>
          )}
          {exams.map((exam) => (
            <article key={exam.id} className="exam-card">
              <div className="exam-card-top">
                <h3>{exam.title}</h3>
                <span className={`badge ${exam.published ? 'badge-success' : 'badge-muted'}`}>
                  {exam.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="exam-desc">{exam.description}</p>
              <ul className="exam-meta">
                <li>{exam.duration} min</li>
                <li>{exam.questionCount || 0} questions</li>
                <li>{exam.attemptCount || 0} attempts</li>
              </ul>
              <div className="exam-card-actions">
                <Link to={`/teacher/exam/${exam.id}/questions`} className="btn btn-secondary">
                  Manage questions
                </Link>
                <Link to={`/teacher/exam/${exam.id}/attempts`} className="btn btn-ghost">
                  View attempts
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  )
}
