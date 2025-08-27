const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const dotenv = require("dotenv")
const http = require("http")
const { Server } = require("socket.io")
const socketAuth = require("./middleware/socketAuth")
const Message = require("./models/Message")
const authRoutes = require("./routes/authRoutes")
const taskRoutes = require("./routes/taskRoutes")

dotenv.config()
const app = express()
app.use(cors())
app.use(express.json())
app.use("/api/auth", authRoutes)
app.use("/api/tasks", taskRoutes)

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
  }
})

io.use(socketAuth)

const onlineUsers = new Map()
const messageRateLimit = new Map()

io.on("connection", socket => {
  const userId = socket.user.id
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set())
  onlineUsers.get(userId).add(socket.id)
  io.emit("user_online", Array.from(onlineUsers.keys()))

  socket.on("join_room", room => socket.join(room))
  socket.on("leave_room", room => socket.leave(room))

  socket.on("typing", ({ room, isTyping }) => {
    socket.to(room).emit("typing", { userId, username: socket.user.username, isTyping })
  })

  socket.on("send_message", async ({ room, content }) => {
    const now = Date.now()
    const last = messageRateLimit.get(socket.id) || 0
    if (now - last < 700) return
    messageRateLimit.set(socket.id, now)

    try {
      const message = new Message({ content, sender: userId, room })
      await message.save()
      const populated = await message.populate("sender", "username")
      io.to(room).emit("receive_message", {
        _id: populated._id,
        content: populated.content,
        sender: { _id: populated.sender._id, username: populated.sender.username },
        room: populated.room,
        timestamp: populated.timestamp
      })
    } catch {
      socket.emit("error_message", { error: "Message failed" })
    }
  })

  socket.on("disconnect", () => {
    if (onlineUsers.has(userId)) {
      const set = onlineUsers.get(userId)
      set.delete(socket.id)
      if (set.size === 0) onlineUsers.delete(userId)
    }
    io.emit("user_offline", Array.from(onlineUsers.keys()))
  })
})

app.get("/api/rooms/:room/messages", async (req, res) => {
  try {
    const { room } = req.params
    const messages = await Message.find({ room })
      .sort({ timestamp: 1 })
      .populate("sender", "username")
    res.status(200).json(messages)
  } catch {
    res.status(500).json({ error: "Server error" })
  }
})

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    const port = process.env.PORT || 5000
    server.listen(port, () => console.log("Server running on port", port))
  })
  .catch(() => console.log("DB connection failed"))
