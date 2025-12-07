const Wholesaler = require('../models/Wholesaler');

exports.createWholesaler = async (req, res) => {
  try {
    const w = await Wholesaler.create(req.body);
    res.status(201).json({ wholesaler: w });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.listWholesalers = async (req, res) => {
  const list = await Wholesaler.find().lean();
  res.json({ wholesalers: list });
};
