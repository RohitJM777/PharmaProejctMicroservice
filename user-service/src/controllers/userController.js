const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Tesseract = require("tesseract.js");
const multer = require("multer");
const path = require("path");
const Prescription = require('../models/Prescription');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const auth = require('../middlewares/auth'); // protect middleware



const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:4300';
// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    user = await User.create({ name, email, password: hashedPassword, role });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(200).json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get logged-in user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};




const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});



exports.uploadPrescription = async (req, res) => {
  try {
    // ensure file present
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    // save local path from multer
    const filePath = req.file.path; // e.g., 'uploads/167...jpg'

    // Prepare Prescription document skeleton
    const prescriptionDoc = {
      patient: req.user._id,
      originalFilePath: filePath,
      parsedMedicines: [],
      status: 'pending'
    };

    // Try to POST file to AI service
    try {
      const form = new FormData();
      // AI expects form field "file"
      form.append('file', fs.createReadStream(filePath));

      const headers = form.getHeaders();

      const aiResp = await axios.post(`${AI_SERVICE_URL}/api/parse`, form, {
        headers,
        timeout: 60_000 // 60 seconds
      });

      if (aiResp?.data?.parsedMedicines) {
        prescriptionDoc.parsedMedicines = aiResp.data.parsedMedicines;
        prescriptionDoc.status = 'reviewed'; // parsed and ready for pharmacist review
      } else {
        // If AI returns success but no parsed medicines
        prescriptionDoc.status = 'pending_ai';
      }
    } catch (aiErr) {
      // AI service failed — log and continue.
      console.error('AI parse failed:', aiErr.message || aiErr);
      prescriptionDoc.status = 'pending_ai'; // mark for later processing
    }

    // Save to DB
    const prescription = await Prescription.create(prescriptionDoc);

    // Link to patient record
    const user = await User.findById(req.user._id);
    if (user) {
      user.uploadedPrescriptions = user.uploadedPrescriptions || [];
      user.uploadedPrescriptions.push(prescription._id);
      await user.save();
    }

    // Return the prescription
    return res.status(201).json({ prescription });
  } catch (err) {
    console.error('uploadPrescription error:', err);
    return res.status(500).json({ message: 'Failed to upload prescription', error: err.message });
  }
};
