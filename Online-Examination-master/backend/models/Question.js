import mongoose from 'mongoose'

const questionSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
    text: { type: String, required: true, trim: true },
    options: { type: [String], required: true, validate: (v) => v.length >= 2 },
    correctIndex: { type: Number, required: true, min: 0 },
    marks: { type: Number, default: 5, min: 1 },
  },
  { timestamps: true },
)

export default mongoose.model('Question', questionSchema)
