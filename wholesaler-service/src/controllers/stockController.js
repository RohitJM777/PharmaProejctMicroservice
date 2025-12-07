const BulkStock = require('../models/BulkStock');
const { emitEvent } = require('../utils/events');

// add or update stock
exports.upsertStock = async (req, res) => {
  try {
    const { wholesalerId, medicineName, medicineId, quantity, pricePerUnit, minOrderQty } = req.body;
    if (!wholesalerId || !medicineName || !pricePerUnit) return res.status(400).json({ message: 'missing fields' });

    let stock = await BulkStock.findOne({ wholesalerId, medicineName });
    if (stock) {
      // update
      if (quantity !== undefined) stock.quantity = Number(stock.quantity || 0) + Number(quantity);
      if (pricePerUnit !== undefined) stock.pricePerUnit = pricePerUnit;
      if (minOrderQty !== undefined) stock.minOrderQty = minOrderQty;
      stock.lastUpdated = new Date();
      await stock.save();
    } else {
      stock = await BulkStock.create({ wholesalerId, medicineName, medicineId, quantity: Number(quantity || 0), pricePerUnit, minOrderQty });
    }

    emitEvent('stock.updated', stock);
    res.json({ stock });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.searchStock = async (req, res) => {
  try {
    const { q, page = 1, limit = 20, minQty } = req.query;
    const filter = {};
    if (q) filter.medicineName = { $regex: q, $options: 'i' };
    if (minQty) filter.quantity = { $gte: Number(minQty) };

    const stocks = await BulkStock.find(filter).skip((page-1)*limit).limit(Number(limit));
    res.json({ stocks });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
