const mongoose = require("mongoose")

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  variant: {
    size: String,
    color: String
  },
  quantity: { type: Number, default: 1 }
})

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [cartItemSchema]
})

module.exports = mongoose.model("Cart", cartSchema)
