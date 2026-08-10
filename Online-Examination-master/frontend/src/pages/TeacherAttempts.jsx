import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { attemptApi, examApi } from '../services/api'

export default function TeacherAttempts() {
  const { examId } = useParams()
  const [exam, setExam] = useState(null)
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [examData, attemptList] = await Promise.all([
          examApi.get(examId),
          attemptApi.list({ examId }),
        ])
        setExam(examData)
        setAttempts(attemptList.filter((a) => a.submittedAt))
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
        <p className="muted">Loading attempts...</p>
      </Layout>
    )
  }

  if (!exam) {
    return (
      <Layout title="Not found">
        <p className="empty-state">{error || 'Exam not found.'}</p>
      </Layout>
    )
  }

  return (
    <Layout title={`Attempts — ${exam.title}`}>
      <section className="page-section">
        <div className="section-head">
          <div>
            <h2>Student attempts</h2>
            <p className="muted">{attempts.length} submission(s)</p>
          </div>
          <Link to="/teacher" className="btn btn-ghost">
            Back
          </Link>
        </div>

        {attempts.length === 0 ? (
          <p className="empty-state">No students have taken this exam yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Score</th>
                  <th>Tab switches</th>
                  <th>Proctor events</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td>{a.studentName || a.studentId}</td>
                    <td>
                      {a.score}/{a.totalMarks}
                    </td>
                    <td>
                      {a.proctorLogs?.filter((l) => l.type === 'tab_switch').length || 0}
                    </td>
                    <td>{a.proctorLogs?.length || 0}</td>
                    <td>{new Date(a.submittedAt).toLocaleString()}</td>
                    <td>
                      <Link to={`/results/${a.id}`}>Review</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Layout>
  )
}
