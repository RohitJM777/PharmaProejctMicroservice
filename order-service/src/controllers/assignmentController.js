const Order = require("../models/Order");
const axios = require("axios");
const { calculateDistance } = require("../utils/distance");
const { emitEvent } = require("../utils/events");

exports.assignPharmacy = async (req, res) => {
  try {
    const { orderId, userLat, userLng } = req.body;

    const order = await Order.findById(orderId);

    const { data } = await axios.get("http://pharmacy-service:4002/api/pharmacy/all");

    let nearest = null;
    let minDistance = Infinity;

    data.pharmacies.forEach(pharmacy => {
      const dist = calculateDistance(
        userLat,
        userLng,
        pharmacy.location.lat,
        pharmacy.location.lng
      );

      if (dist < minDistance) {
        nearest = pharmacy;
        minDistance = dist;
      }
    });

    order.pharmacyId = nearest._id;
    order.status = "assigned";
    order.statusTimeline.push({ status: "assigned" });

    await order.save();

    emitEvent("order.assigned", { orderId, pharmacyId: nearest._id });

    res.json({
      message: "Pharmacy assigned",
      pharmacy: nearest,
      order
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
