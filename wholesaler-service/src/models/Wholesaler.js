const mongoose = require('mongoose');

const wholesalerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contactEmail: String,
  contactPhone: String,
  address: String,
  enabled: { type: Boolean, default: true },
  leadTimeDays: { type: Number, default: 2 } // typical fulfillment lead-time
}, { timestamps: true });

module.exports = mongoose.model('Wholesaler', wholesalerSchema);
