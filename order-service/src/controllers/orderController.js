const Order = require("../models/Order");
const axios = require("axios");
const { calculateDistance } = require("../utils/distance");
const { emitEvent } = require("../utils/events");

exports.createOrder = async (req, res) => {
  try {
    const { items, priority, parsedPrescription, prescriptionImage } = req.body;

    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = totalAmount * 0.10;
    const finalAmount = totalAmount - discount;

    const commission = finalAmount * 0.02;

    const order = await Order.create({
      userId: req.user.id,
      items,
      totalAmount,
      discount,
      finalAmount,
      commission,
      priority,
      parsedPrescription,
      prescriptionImage,
      statusTimeline: [{ status: "pending" }]
    });

    emitEvent("order.created", order);

    res.status(201).json({ order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
