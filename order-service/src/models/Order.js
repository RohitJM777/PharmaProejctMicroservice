const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },

  pharmacyId: { type: String },  // auto-assigned
  wholesalerId: { type: String }, // fallback supplier

  items: [
    {
      medicineId: String,
      name: String,
      quantity: Number,
      price: Number,
      status: { type: String, default: "pending" } 
    }
  ],

  totalAmount: Number,
  discount: Number,
  finalAmount: Number,
  commission: Number,

  prescriptionImage: String,
  parsedPrescription: Object,

  priority: { type: String, default: "normal" }, // normal / critical

  status: {
    type: String,
    enum: [
      "pending",
      "assigned",
      "processing",
      "packed",
      "out_for_delivery",
      "delivered",
      "cancelled"
    ],
    default: "pending"
  },

  statusTimeline: [
    {
      status: String,
      timestamp: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
