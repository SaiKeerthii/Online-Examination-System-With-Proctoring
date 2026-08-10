export function formatUser(user) {
  if (!user) return null
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export function formatExam(exam, extra = {}) {
  return {
    id: exam._id.toString(),
    title: exam.title,
    description: exam.description,
    duration: exam.duration,
    totalMarks: exam.totalMarks,
    published: exam.published,
    teacherId: exam.teacherId?.toString?.() || exam.teacherId,
    createdAt: exam.createdAt,
    ...extra,
  }
}

export function formatQuestion(q, includeAnswer = true) {
  const base = {
    id: q._id.toString(),
    examId: q.examId?.toString?.() || q.examId,
    text: q.text,
    options: q.options,
    marks: q.marks,
  }
  if (includeAnswer) base.correctIndex = q.correctIndex
  return base
}

export function formatAttempt(attempt, extra = {}) {
  const answers = {}
  if (attempt.answers) {
    for (const [key, val] of attempt.answers.entries()) {
      answers[key] = val
    }
  }

  return {
    id: attempt._id.toString(),
    examId: attempt.examId?.toString?.() || attempt.examId,
    studentId: attempt.studentId?.toString?.() || attempt.studentId,
    studentName: attempt.studentName,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
    answers,
    score: attempt.score,
    totalMarks: attempt.totalMarks,
    proctorLogs: attempt.proctorLogs || [],
    review: attempt.review || [],
    ...extra,
  }
}
