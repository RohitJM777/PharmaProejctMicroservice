const mongoose = require("mongoose");

const pharmacySchema = new mongoose.Schema({
  userId: { type: String, required: true }, // reference from User Service
  name: String,
  address: String,
  location: {
    lat: Number,
    lng: Number
  },
  approved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Pharmacy", pharmacySchema);
