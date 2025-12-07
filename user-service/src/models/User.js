const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["patient","doctor","pharmacy","lab","admin"], required: true },
  phone: { type: String },
  address: { type: String },
  specialization: { type: String },  // doctor only
  bio: { type: String },             // doctor only
  experience: { type: Number },      // doctor only
  inventory: [{ type: mongoose.Schema.Types.ObjectId, ref: "Medicine" }], // pharmacy
  uploadedPrescriptions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Prescription" }], // patient
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
