const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")
const auth = require("../middleware/authMiddleware")
const router = express.Router()

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body
    if (!username || !email || !password) return res.status(400).json({ error: "All fields required" })
    const exist = await User.findOne({ $or: [{ username }, { email }] })
    if (exist) return res.status(400).json({ error: "User already exists" })
    const hashed = await bcrypt.hash(password, 10)
    const user = new User({ username, email, password: hashed })
    await user.save()
    res.status(201).json({ message: "User registered" })
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(400).json({ error: "Invalid credentials" })
    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(400).json({ error: "Invalid credentials" })
    const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "1h" })
    res.status(200).json({ token })
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password")
    if (!user) return res.status(404).json({ error: "User not found" })
    res.status(200).json(user)
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

module.exports = router
