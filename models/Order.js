const mongoose = require("mongoose")

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  variant: { size: String, color: String },
  quantity: Number,
  price: Number
})

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [orderItemSchema],
  total: Number,
  status: { type: String, enum: ["Pending","Processing","Shipped","Delivered","Cancelled"], default: "Pending" },
  shippingAddress: {
    name: String,
    phone: String,
    addressLine1: String,
    city: String,
    country: String,
    zip: String
  },
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Order", orderSchema)
