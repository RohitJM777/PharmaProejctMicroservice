const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema({
  pharmacy: { type: mongoose.Schema.Types.ObjectId, ref: "Pharmacy", required: true },
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
  stock: { type: Number, default: 0 },
  expiryDate: Date
}, { timestamps: true });

module.exports = mongoose.model("Inventory", inventorySchema);
