const jwt = require("jsonwebtoken")
const User = require("../models/User")

async function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1]
  if (!token) return res.status(401).json({ error: "Unauthorized" })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id)
    next()
  } catch {
    res.status(401).json({ error: "Invalid token" })
  }
}

function admin(req, res, next) {
  if (req.user && req.user.isAdmin) return next()
  res.status(403).json({ error: "Admin only" })
}

module.exports = { auth, admin }
