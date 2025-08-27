const jwt = require("jsonwebtoken")

async function socketAuth(socket, next) {
  const token = socket.handshake.auth && socket.handshake.auth.token
  if (!token) return next(new Error("Unauthorized"))
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    socket.user = { id: decoded.id, username: decoded.username }
    next()
  } catch (err) {
    next(new Error("Invalid token"))
  }
}

module.exports = socketAuth
