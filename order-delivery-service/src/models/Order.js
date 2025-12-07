const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  medicineId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Medicine' },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }, // price per unit at time of order
  discount: { type: Number, default: 0 }
});

const orderSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' }, // optional
  pharmacy: { type: mongoose.Schema.Types.ObjectId, ref: 'Pharmacy' }, // assigned pharmacy
  totalPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending','accepted','partial','dispatched','delivered','cancelled'], default: 'pending' },
  critical: { type: Boolean, default: false },
  forwardedToWholesaler: { type: Boolean, default: false },
  deliveryEtaMinutes: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
