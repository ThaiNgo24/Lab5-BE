const express = require("express")
const router = express.Router()
const Cart = require("../models/Cart")
const { auth } = require("../middleware/auth")

router.get("/", auth, async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate("items.product")
  if (!cart) cart = await new Cart({ user: req.user._id, items: [] }).save()
  res.json(cart)
})

router.post("/add", auth, async (req, res) => {
  const { product, variant, quantity } = req.body
  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) cart = await new Cart({ user: req.user._id, items: [] }).save()
  const index = cart.items.findIndex(i => i.product.equals(product) && i.variant.size === variant.size && i.variant.color === variant.color)
  if (index >= 0) cart.items[index].quantity += quantity
  else cart.items.push({ product, variant, quantity })
  await cart.save()
  res.json(cart)
})

router.post("/remove", auth, async (req, res) => {
  const { productId, variant } = req.body
  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) return res.json({})
  cart.items = cart.items.filter(i => !(i.product.equals(productId) && i.variant.size === variant.size && i.variant.color === variant.color))
  await cart.save()
  res.json(cart)
})

module.exports = router
