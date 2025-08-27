const express = require("express")
const router = express.Router()
const Order = require("../models/Order")
const Cart = require("../models/Cart")
const Product = require("../models/Product")
const { auth, admin } = require("../middleware/auth")
const mongoose = require("mongoose")

router.post("/", auth, async (req, res) => {
  const session = await mongoose.startSession()
  try {
    session.startTransaction()
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product")
    if (!cart || cart.items.length === 0) throw new Error("Cart empty")
    const items = cart.items.map(i => ({
      product: i.product._id,
      variant: i.variant,
      quantity: i.quantity,
      price: i.product.price
    }))
    const total = items.reduce((a,b) => a + b.price*b.quantity, 0)
    const order = new Order({
      user: req.user._id,
      items,
      total,
      shippingAddress: req.body.shippingAddress
    })
    await order.save({ session })
    cart.items = []
    await cart.save({ session })
    await session.commitTransaction()
    res.json(order)
  } catch(e) {
    await session.abortTransaction()
    res.status(400).json({ error: e.message })
  } finally {
    session.endSession()
  }
})

router.get("/", auth, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json(orders)
})

router.get("/:id", auth, async (req, res) => {
  const order = await Order.findById(req.params.id).populate("items.product")
  res.json(order)
})

router.put("/:id/status", auth, admin, async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
  res.json(order)
})

module.exports = router
