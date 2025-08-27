const express = require("express")
const Task = require("../models/Task")
const auth = require("../middleware/authMiddleware")
const router = express.Router()

router.use(auth)

router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id })
    res.status(200).json(tasks)
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

router.post("/", async (req, res) => {
  try {
    const { title, description } = req.body
    if (!title) return res.status(400).json({ error: "Title is required" })
    const task = new Task({ title, description, userId: req.user.id })
    await task.save()
    res.status(201).json(task)
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id })
    if (!task) return res.status(404).json({ error: "Task not found" })
    res.status(200).json(task)
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    )
    if (!task) return res.status(404).json({ error: "Task not found" })
    res.status(200).json(task)
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
    if (!task) return res.status(404).json({ error: "Task not found" })
    res.status(200).json({ message: "Task deleted" })
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

module.exports = router
