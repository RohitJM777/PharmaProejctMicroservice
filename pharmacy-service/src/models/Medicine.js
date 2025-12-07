const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  genericName: String,
  manufacturer: String,
  category: String,
  image: String,
  price: Number,
  discount: Number,
  prescriptionRequired: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Medicine", medicineSchema);
