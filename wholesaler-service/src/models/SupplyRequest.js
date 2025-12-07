const mongoose = require('mongoose');

const supplyRequestSchema = new mongoose.Schema({
  pharmacyId: { type: String, required: true }, // pharmacy user id
  items: [
    {
      medicineId: String,
      medicineName: String,
      quantity: Number
    }
  ],
  status: { type: String, enum: ['pending','accepted','partial','fulfilled','rejected'], default: 'pending' },
  assignedWholesaler: { type: mongoose.Schema.Types.ObjectId, ref: 'Wholesaler' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  notes: String
});

module.exports = mongoose.model('SupplyRequest', supplyRequestSchema);
