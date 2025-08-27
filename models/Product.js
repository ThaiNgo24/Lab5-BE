const mongoose = require("mongoose")

const variantSchema = new mongoose.Schema({
  size: String,
  color: String,
  stock: { type: Number, default: 0 }
})

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  images: [String],
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  variants: [variantSchema],
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Product", productSchema)
