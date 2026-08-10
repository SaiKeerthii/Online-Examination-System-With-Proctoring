import { Router } from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { authRequired, signToken } from '../middleware/auth.js'
import { formatUser } from '../utils/format.js'

const router = Router()

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' })
    }
    if (!['student', 'teacher'].includes(role)) {
      return res.status(400).json({ error: 'Role must be student or teacher' })
    }

    const normalized = email.trim().toLowerCase()
    const exists = await User.findOne({ email: normalized })
    if (exists) return res.status(409).json({ error: 'Email already registered' })

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({
      name: name.trim(),
      email: normalized,
      password: hashed,
      role,
    })

    const token = signToken(user)
    res.status(201).json({ token, user: formatUser(user) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() })
    if (!user) return res.status(401).json({ error: 'Invalid email or password' })

    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(401).json({ error: 'Invalid email or password' })

    const token = signToken(user)
    res.json({ token, user: formatUser(user) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/me', authRequired, (req, res) => {
  res.json({ user: req.userSafe })
})

export default router
