const mongoose = require('mongoose');

const pharmacySchema = new mongoose.Schema({
  userId: { type: String, required: true }, // reference to user-service user._id
  name: String,
  address: String,
  location: { lat: Number, lng: Number }, // required for nearest pharmacy calculation
  approved: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Pharmacy', pharmacySchema);
