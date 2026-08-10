import { Router } from 'express'
import Exam from '../models/Exam.js'
import Question from '../models/Question.js'
import Attempt from '../models/Attempt.js'
import { authRequired, requireRole } from '../middleware/auth.js'
import { formatAttempt } from '../utils/format.js'

const router = Router()

router.use(authRequired)

function gradeAnswers(questions, answersMap) {
  let score = 0
  const review = questions.map((q) => {
    const qid = q._id.toString()
    const selected = answersMap.get(qid)
    const correct = selected === q.correctIndex
    if (correct) score += q.marks
    return {
      questionId: qid,
      text: q.text,
      options: q.options,
      correctIndex: q.correctIndex,
      selected,
      correct,
      marks: q.marks,
    }
  })
  const totalMarks = questions.reduce((s, q) => s + q.marks, 0)
  return { score, totalMarks, review }
}

router.get('/', async (req, res) => {
  try {
    const { examId } = req.query
    const filter = {}

    if (req.user.role === 'student') {
      filter.studentId = req.user._id
      filter.submittedAt = { $ne: null }
      if (examId) filter.examId = examId
    } else if (req.user.role === 'teacher') {
      if (examId) {
        const exam = await Exam.findById(examId)
        if (!exam || exam.teacherId.toString() !== req.user._id.toString()) {
          return res.status(403).json({ error: 'Access denied' })
        }
        filter.examId = examId
      }
    } else if (examId) {
      filter.examId = examId
    }

    const attempts = await Attempt.find(filter).sort({ submittedAt: -1 })
    res.json(attempts.map((a) => formatAttempt(a)))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' })

    const isOwner = attempt.studentId.toString() === req.user._id.toString()
    let isTeacher = false
    if (req.user.role === 'teacher') {
      const exam = await Exam.findById(attempt.examId)
      isTeacher = exam?.teacherId.toString() === req.user._id.toString()
    }

    if (!isOwner && !isTeacher) {
      return res.status(403).json({ error: 'Access denied' })
    }

    res.json(formatAttempt(attempt))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/start', requireRole('student'), async (req, res) => {
  try {
    const { examId } = req.body
    if (!examId) return res.status(400).json({ error: 'examId is required' })

    const exam = await Exam.findById(examId)
    if (!exam || !exam.published) {
      return res.status(404).json({ error: 'Exam not found or not published' })
    }

    const existing = await Attempt.findOne({
      examId,
      studentId: req.user._id,
      submittedAt: { $ne: null },
    })
    if (existing) {
      return res.status(409).json({
        error: 'You already completed this exam',
        attemptId: existing._id.toString(),
      })
    }

    let attempt = await Attempt.findOne({
      examId,
      studentId: req.user._id,
      submittedAt: null,
    })

    if (!attempt) {
      attempt = await Attempt.create({
        examId,
        studentId: req.user._id,
        studentName: req.user.name,
        proctorLogs: [],
      })
    }

    const questions = await Question.find({ examId }).sort({ createdAt: 1 })
    res.status(201).json({
      attempt: formatAttempt(attempt),
      exam: {
        id: exam._id.toString(),
        title: exam.title,
        duration: exam.duration,
        totalMarks: exam.totalMarks,
      },
      questions: questions.map((q) => ({
        id: q._id.toString(),
        text: q.text,
        options: q.options,
        marks: q.marks,
      })),
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:id/proctor', requireRole('student'), async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' })
    if (attempt.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' })
    }
    if (attempt.submittedAt) {
      return res.status(400).json({ error: 'Exam already submitted' })
    }

    const { type, message, timestamp } = req.body
    attempt.proctorLogs.push({
      type,
      message,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
    })
    await attempt.save()

    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:id/submit', requireRole('student'), async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' })
    if (attempt.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' })
    }
    if (attempt.submittedAt) {
      return res.json(formatAttempt(attempt))
    }

    const { answers = {}, proctorLogs = [] } = req.body
    const questions = await Question.find({ examId: attempt.examId }).sort({ createdAt: 1 })

    const answersMap = new Map()
    for (const [qid, val] of Object.entries(answers)) {
      answersMap.set(qid, Number(val))
    }

    const { score, totalMarks, review } = gradeAnswers(questions, answersMap)

    attempt.answers = answersMap
    attempt.score = score
    attempt.totalMarks = totalMarks
    attempt.review = review
    attempt.submittedAt = new Date()

    for (const log of proctorLogs) {
      attempt.proctorLogs.push({
        type: log.type,
        message: log.message,
        timestamp: log.timestamp ? new Date(log.timestamp) : new Date(),
      })
    }

    await attempt.save()
    res.json(formatAttempt(attempt))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
