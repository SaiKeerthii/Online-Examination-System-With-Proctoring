import { Router } from 'express'
import Exam from '../models/Exam.js'
import Question from '../models/Question.js'
import { authRequired, requireRole } from '../middleware/auth.js'
import { formatQuestion } from '../utils/format.js'

const router = Router({ mergeParams: true })

async function getOwnedExam(examId, userId) {
  const exam = await Exam.findById(examId)
  if (!exam) return { error: 'Exam not found', status: 404 }
  if (exam.teacherId.toString() !== userId.toString()) {
    return { error: 'Access denied', status: 403 }
  }
  return { exam }
}

async function updateExamTotalMarks(examId) {
  const questions = await Question.find({ examId })
  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0)
  await Exam.findByIdAndUpdate(examId, { totalMarks })
  return totalMarks
}

router.use(authRequired)

router.get('/', async (req, res) => {
  try {
    const { examId } = req.params
    const exam = await Exam.findById(examId)
    if (!exam) return res.status(404).json({ error: 'Exam not found' })

    const isTeacher = req.user.role === 'teacher'
    const isOwner = exam.teacherId.toString() === req.user._id.toString()

    if (req.user.role === 'student' && !exam.published) {
      return res.status(403).json({ error: 'Exam not available' })
    }
    if (isTeacher && !isOwner) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const questions = await Question.find({ examId }).sort({ createdAt: 1 })
    const includeAnswer = isTeacher && isOwner
    res.json(questions.map((q) => formatQuestion(q, includeAnswer)))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', requireRole('teacher'), async (req, res) => {
  try {
    const { examId } = req.params
    const owned = await getOwnedExam(examId, req.user._id)
    if (owned.error) return res.status(owned.status).json({ error: owned.error })

    const { text, options, correctIndex, marks } = req.body
    if (!text?.trim() || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ error: 'Question text and at least 2 options required' })
    }

    const question = await Question.create({
      examId,
      text: text.trim(),
      options: options.map((o) => o.trim()),
      correctIndex: Number(correctIndex) || 0,
      marks: Number(marks) || 5,
    })

    await updateExamTotalMarks(examId)
    res.status(201).json(formatQuestion(question, true))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.delete('/:questionId', requireRole('teacher'), async (req, res) => {
  try {
    const { examId, questionId } = req.params
    const owned = await getOwnedExam(examId, req.user._id)
    if (owned.error) return res.status(owned.status).json({ error: owned.error })

    const deleted = await Question.findOneAndDelete({ _id: questionId, examId })
    if (!deleted) return res.status(404).json({ error: 'Question not found' })

    const totalMarks = await updateExamTotalMarks(examId)
    res.json({ ok: true, totalMarks })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
