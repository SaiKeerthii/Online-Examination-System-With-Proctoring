import mongoose from 'mongoose'

const examSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    duration: { type: Number, required: true, min: 5, max: 180 },
    totalMarks: { type: Number, default: 0 },
    published: { type: Boolean, default: false },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
)

export default mongoose.model('Exam', examSchema)
