const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  originalFilePath: { type: String, required: true },
  parsedMedicines: [
    {
      name: String,
      dosage: String,
      quantity: String
    }
  ],
  status: { type: String, enum: ['pending','pending_ai','reviewed','accepted','rejected'], default: 'pending' },
  assignedPharmacy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

module.exports = mongoose.model("Prescription", prescriptionSchema);
