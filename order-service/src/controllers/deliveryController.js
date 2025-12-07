const Delivery = require("../models/Delivery");
const Order = require("../models/Order");

exports.assignDelivery = async (req, res) => {
  try {
    const { orderId, deliveryPersonId } = req.body;

    const delivery = await Delivery.create({
      orderId,
      deliveryPersonId,
      assignedTime: new Date(),
      status: "assigned"
    });

    const order = await Order.findById(orderId);
    order.status = "out_for_delivery";
    order.statusTimeline.push({ status: "out_for_delivery" });
    await order.save();

    res.json({ delivery, order });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
