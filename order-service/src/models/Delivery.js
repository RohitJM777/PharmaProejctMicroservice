const mongoose = require("mongoose");

const deliverySchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  deliveryPersonId: String,
  assignedTime: Date,
  completedTime: Date,
  status: {
    type: String,
    enum: ["assigned", "picked_up", "in_transit", "delivered"],
    default: "assigned"
  }
}, { timestamps: true });

module.exports = mongoose.model("Delivery", deliverySchema);
