import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Exam from '../models/Exam.js'
import Question from '../models/Question.js'

const SEED_QUESTIONS = {
  'JavaScript Fundamentals': [
    {
      text: 'Which keyword declares a block-scoped variable in JavaScript?',
      options: ['var', 'let', 'function', 'define'],
      correctIndex: 1,
      marks: 5,
    },
    {
      text: 'What does `typeof null` return in JavaScript?',
      options: ['null', 'undefined', 'object', 'number'],
      correctIndex: 2,
      marks: 5,
    },
    {
      text: 'Which method adds an element to the end of an array?',
      options: ['push()', 'pop()', 'shift()', 'slice()'],
      correctIndex: 0,
      marks: 5,
    },
    {
      text: 'What is the output of `2 + "2"` in JavaScript?',
      options: ['4', '22', 'NaN', 'Error'],
      correctIndex: 1,
      marks: 5,
    },
  ],
  'HTML & CSS Basics': [
    {
      text: 'Which HTML tag is used for the largest heading?',
      options: ['<h6>', '<h1>', '<head>', '<title>'],
      correctIndex: 1,
      marks: 5,
    },
    {
      text: 'Which CSS property controls text size?',
      options: ['font-weight', 'font-size', 'text-align', 'color'],
      correctIndex: 1,
      marks: 5,
    },
  ],
}

export async function seedDatabase() {
  const count = await User.countDocuments()
  if (count > 0) {
    console.log('Database already seeded, skipping')
    return
  }

  console.log('Seeding database...')

  const studentPass = await bcrypt.hash('password123', 10)
  const teacherPass = await bcrypt.hash('password123', 10)

  const student = await User.create({
    name: 'Demo Student',
    email: 'student@demo.com',
    password: studentPass,
    role: 'student',
  })

  const teacher = await User.create({
    name: 'Demo Teacher',
    email: 'teacher@demo.com',
    password: teacherPass,
    role: 'teacher',
  })

  for (const [title, questions] of Object.entries(SEED_QUESTIONS)) {
    const description =
      title === 'JavaScript Fundamentals'
        ? 'Test your knowledge of JS basics — variables, functions, and arrays.'
        : 'Covers semantic HTML, CSS layout, and responsive design.'

    const duration = title === 'JavaScript Fundamentals' ? 30 : 20
    const totalMarks = questions.reduce((s, q) => s + q.marks, 0)

    const exam = await Exam.create({
      title,
      description,
      duration,
      totalMarks,
      published: true,
      teacherId: teacher._id,
    })

    await Question.insertMany(
      questions.map((q) => ({
        examId: exam._id,
        ...q,
      })),
    )
  }

  console.log('Seed complete')
  console.log('  Student: student@demo.com / password123')
  console.log('  Teacher: teacher@demo.com / password123')
  void student
}
