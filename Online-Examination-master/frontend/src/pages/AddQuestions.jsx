import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { examApi, questionApi } from '../services/api'

const emptyQuestion = {
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  marks: 5,
}

export default function AddQuestions() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const [exam, setExam] = useState(null)
  const [questions, setQuestions] = useState([])
  const [draft, setDraft] = useState(emptyQuestion)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [examData, questionList] = await Promise.all([
          examApi.get(examId),
          questionApi.list(examId),
        ])
        setExam(examData)
        setQuestions(questionList)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [examId])

  const updateDraftOption = (index, value) => {
    setDraft((prev) => {
      const options = [...prev.options]
      options[index] = value
      return { ...prev, options }
    })
  }

  const addQuestion = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const created = await questionApi.add(examId, {
        text: draft.text.trim(),
        options: draft.options.map((o) => o.trim()),
        correctIndex: draft.correctIndex,
        marks: draft.marks,
      })
      setQuestions((prev) => [...prev, created])
      setExam((prev) => ({
        ...prev,
        totalMarks: (prev.totalMarks || 0) + created.marks,
      }))
      setDraft(emptyQuestion)
    } catch (err) {
      setError(err.message)
    }
  }

  const removeQuestion = async (id) => {
    setError('')
    try {
      const { totalMarks } = await questionApi.remove(examId, id)
      setQuestions((prev) => prev.filter((q) => q.id !== id))
      setExam((prev) => ({ ...prev, totalMarks }))
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) {
    return (
      <Layout title="Loading...">
        <p className="muted">Loading exam...</p>
      </Layout>
    )
  }

  if (!exam) {
    return (
      <Layout title="Exam not found">
        <p className="empty-state">{error || 'Exam not found.'}</p>
      </Layout>
    )
  }

  return (
    <Layout title={`Questions — ${exam.title}`}>
      <section className="page-section">
        <div className="section-head">
          <div>
            <h2>Manage questions</h2>
            <p className="muted">
              {questions.length} question(s) · {exam.totalMarks} total marks
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/teacher')}>
            Done
          </button>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="two-col">
          <form onSubmit={addQuestion} className="stack-form panel">
            <h3>Add MCQ</h3>
            <label>
              Question
              <textarea
                value={draft.text}
                onChange={(e) => setDraft((p) => ({ ...p, text: e.target.value }))}
                required
              />
            </label>
            {draft.options.map((opt, i) => (
              <label key={i}>
                Option {i + 1}
                <input
                  value={opt}
                  onChange={(e) => updateDraftOption(i, e.target.value)}
                  required
                />
              </label>
            ))}
            <label>
              Correct option
              <select
                value={draft.correctIndex}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, correctIndex: Number(e.target.value) }))
                }
              >
                {draft.options.map((_, i) => (
                  <option key={i} value={i}>
                    Option {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Marks
              <input
                type="number"
                min={1}
                value={draft.marks}
                onChange={(e) => setDraft((p) => ({ ...p, marks: Number(e.target.value) }))}
              />
            </label>
            <button type="submit" className="btn btn-primary">
              Add question
            </button>
          </form>

          <div className="panel">
            <h3>Question list</h3>
            {questions.length === 0 && <p className="muted">No questions added yet.</p>}
            <ul className="question-list">
              {questions.map((q, i) => (
                <li key={q.id} className="question-list-item">
                  <div>
                    <strong>Q{i + 1}.</strong> {q.text}
                    <p className="muted small">
                      Answer: {q.options[q.correctIndex]} · {q.marks} marks
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeQuestion(q.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Layout>
  )
}
