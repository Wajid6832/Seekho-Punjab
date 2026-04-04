import express from 'express'
import User from '../models/User.js'
import { auth } from '../middleware/auth.js'

const router = express.Router()

// Get current logged-in user profile
router.get('/me', auth, async (req, res) => {
  try {
    res.json(req.user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Simple update profile route
router.put('/me', auth, async (req, res) => {
  try {
    const { name, avatar } = req.body
    const updates = {}

    if (typeof name === 'string') {
      updates.name = name.trim()
    }

    if (typeof avatar === 'string') {
      updates.avatar = avatar.trim()
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password')
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

router.put('/me/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' })
    }

    if (String(newPassword).length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters long' })
    }

    const user = await User.findById(req.user._id)
    if (!user || !user.password) {
      return res.status(400).json({ message: 'User password is not available' })
    }

    const isMatch = await user.comparePassword(currentPassword)
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' })
    }

    user.password = newPassword
    await user.save()

    return res.json({ message: 'Password changed successfully' })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
})

export default router
