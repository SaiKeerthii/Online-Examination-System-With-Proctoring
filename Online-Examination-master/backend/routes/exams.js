import { Router } from 'express'
import Exam from '../models/Exam.js'
import Question from '../models/Question.js'
import Attempt from '../models/Attempt.js'
import { authRequired, requireRole } from '../middleware/auth.js'
import { formatExam } from '../utils/format.js'

const router = Router()

router.use(authRequired)

router.get('/', async (req, res) => {
  try {
    let exams
    if (req.user.role === 'teacher') {
      exams = await Exam.find({ teacherId: req.user._id }).sort({ createdAt: -1 })
    } else {
      exams = await Exam.find({ published: true }).sort({ createdAt: -1 })
    }

    const result = await Promise.all(
      exams.map(async (exam) => {
        const questionCount = await Question.countDocuments({ examId: exam._id })
        const attemptCount = await Attempt.countDocuments({
          examId: exam._id,
          submittedAt: { $ne: null },
        })
        return formatExam(exam, { questionCount, attemptCount })
      }),
    )

    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id)
    if (!exam) return res.status(404).json({ error: 'Exam not found' })

    if (req.user.role === 'student' && !exam.published) {
      return res.status(403).json({ error: 'Exam not available' })
    }
    if (
      req.user.role === 'teacher' &&
      exam.teacherId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const questionCount = await Question.countDocuments({ examId: exam._id })
    res.json(formatExam(exam, { questionCount }))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', requireRole('teacher'), async (req, res) => {
  try {
    const { title, description, duration, published } = req.body
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title and description are required' })
    }

    const exam = await Exam.create({
      title: title.trim(),
      description: description.trim(),
      duration: Number(duration) || 30,
      published: Boolean(published),
      totalMarks: 0,
      teacherId: req.user._id,
    })

    res.status(201).json(formatExam(exam))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
