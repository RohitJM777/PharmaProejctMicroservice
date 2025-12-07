const Medicine = require("../models/Medicine");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

exports.uploadImage = upload.single("image");

// Create medicine
exports.createMedicine = async (req, res) => {
  try {
    const { name, genericName, manufacturer, category, price, discount, prescriptionRequired } = req.body;

    const medicine = await Medicine.create({
      name,
      genericName,
      manufacturer,
      category,
      price,
      discount,
      prescriptionRequired,
      image: req.file ? req.file.path : null
    });

    res.status(201).json({ medicine });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all medicines
exports.getAllMedicines = async (req, res) => {
  const meds = await Medicine.find();
  res.json({ medicines: meds });
};
