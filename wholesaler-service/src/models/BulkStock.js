const mongoose = require('mongoose');

const bulkStockSchema = new mongoose.Schema({
  wholesalerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Wholesaler', required: true, index: true },
  medicineName: { type: String, required: true, index: true },
  medicineId: { type: String }, // optional reference to Medicine._id (string to avoid tight coupling)
  quantity: { type: Number, default: 0 },
  pricePerUnit: { type: Number, required: true },
  minOrderQty: { type: Number, default: 10 },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('BulkStock', bulkStockSchema);
