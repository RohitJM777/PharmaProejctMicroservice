const Pharmacy = require("../models/Pharmacy");

exports.registerPharmacy = async (req, res) => {
  try {
    const { name, address, lat, lng } = req.body;

    const pharmacy = await Pharmacy.create({
      userId: req.user.id, // from auth middleware
      name,
      address,
      location: { lat, lng }
    });

    res.status(201).json({ pharmacy });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyPharmacy = async (req, res) => {
  const pharmacy = await Pharmacy.findOne({ userId: req.user.id });
  res.json({ pharmacy });
};
