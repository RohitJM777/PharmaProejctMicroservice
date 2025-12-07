const Inventory = require("../models/Inventory");

exports.addStock = async (req, res) => {
  try {
    const { pharmacyId, medicineId, stock, expiryDate } = req.body;

    let inv = await Inventory.findOne({ pharmacy: pharmacyId, medicine: medicineId });

    if (inv) {
      inv.stock += stock;
    } else {
      inv = await Inventory.create({
        pharmacy: pharmacyId,
        medicine: medicineId,
        stock,
        expiryDate
      });
    }

    await inv.save();

    res.json({ inventory: inv });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getPharmacyInventory = async (req, res) => {
  const pharmacyId = req.params.id;
  const inventory = await Inventory.find({ pharmacy: pharmacyId }).populate("medicine");
  res.json({ inventory });
};
