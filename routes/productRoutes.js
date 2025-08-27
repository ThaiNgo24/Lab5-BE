const express = require("express")
const router = express.Router()
const Product = require("../models/Product")
const { auth, admin } = require("../middleware/auth")

router.get("/", async (req, res) => {
  const { page = 1, limit = 10, search, category } = req.query
  const filter = {}
  if (search) filter.name = { $regex: search, $options: "i" }
  if (category) filter.category = category
  const products = await Product.find(filter)
    .skip((page-1)*limit)
    .limit(Number(limit))
  res.json(products)
})

router.get("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id).populate("category")
  res.json(product)
})

router.post("/", auth, admin, async (req, res) => {
  const product = new Product(req.body)
  await product.save()
  res.json(product)
})

router.put("/:id", auth, admin, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
  res.json(product)
})

router.delete("/:id", auth, admin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id)
  res.json({ success: true })
})

module.exports = router
