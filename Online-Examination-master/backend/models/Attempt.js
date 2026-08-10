import mongoose from 'mongoose'

const proctorLogSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    message: String,
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
)

const reviewItemSchema = new mongoose.Schema(
  {
    questionId: String,
    text: String,
    options: [String],
    correctIndex: Number,
    selected: Number,
    correct: Boolean,
    marks: Number,
  },
  { _id: false },
)

const attemptSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: String,
    startedAt: { type: Date, default: Date.now },
    submittedAt: Date,
    answers: { type: Map, of: Number, default: {} },
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    proctorLogs: [proctorLogSchema],
    review: [reviewItemSchema],
  },
  { timestamps: true },
)

attemptSchema.index({ examId: 1, studentId: 1 })

export default mongoose.model('Attempt', attemptSchema)
