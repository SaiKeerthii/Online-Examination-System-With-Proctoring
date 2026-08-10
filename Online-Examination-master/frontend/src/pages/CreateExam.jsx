import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { examApi } from '../services/api'

export default function CreateExam() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    duration: 30,
    published: true,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const exam = await examApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        duration: Number(form.duration),
        published: form.published,
      })
      navigate(`/teacher/exam/${exam.id}/questions`)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <Layout title="Create exam">
      <section className="page-section narrow">
        <h2>New exam</h2>
        {error && <p className="form-error">{error}</p>}
        <form onSubmit={handleSubmit} className="stack-form">
          <label>
            Exam title
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Duration (minutes)
            <input
              type="number"
              name="duration"
              min={5}
              max={180}
              value={form.duration}
              onChange={handleChange}
              required
            />
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              name="published"
              checked={form.published}
              onChange={handleChange}
            />
            Publish immediately (visible to students)
          </label>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/teacher')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create & add questions'}
            </button>
          </div>
        </form>
      </section>
    </Layout>
  )
}
