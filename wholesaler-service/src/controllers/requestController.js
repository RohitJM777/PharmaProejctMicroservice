const SupplyRequest = require('../models/SupplyRequest');
const BulkStock = require('../models/BulkStock');
const Wholesaler = require('../models/Wholesaler');
const { emitEvent } = require('../utils/events');

/**
 * Pharmacy posts supply request when they can't fulfill order items.
 * Body: { pharmacyId, items: [{ medicineId, medicineName, quantity }] }
 */
exports.createRequest = async (req, res) => {
  try {
    const { pharmacyId, items, notes } = req.body;
    if (!pharmacyId || !items || !items.length) return res.status(400).json({ message: 'Invalid request' });

    // Basic greedy assign: find wholesalers that can fulfill all items
    const wholesalers = await Wholesaler.find({ enabled: true }).lean();
    const candidate = [];

    for (const w of wholesalers) {
      let can = true;
      for (const it of items) {
        const stock = await BulkStock.findOne({ wholesalerId: w._id, medicineName: new RegExp(`^${escapeRegex(it.medicineName)}$`, 'i') });
        if (!stock || stock.quantity < it.quantity) { can = false; break; }
      }
      if (can) candidate.push(w);
    }

    let assignedWholesaler = null;
    if (candidate.length > 0) assignedWholesaler = candidate[0];

    const reqDoc = await SupplyRequest.create({
      pharmacyId,
      items,
      status: assignedWholesaler ? 'accepted' : 'pending',
      assignedWholesaler: assignedWholesaler ? assignedWholesaler._id : null,
      notes
    });

    // If accepted, decrement bulk stock (simple atomic operations)
    if (assignedWholesaler) {
      for (const it of items) {
        await BulkStock.findOneAndUpdate(
          { wholesalerId: assignedWholesaler._id, medicineName: new RegExp(`^${escapeRegex(it.medicineName)}$`, 'i') },
          { $inc: { quantity: -it.quantity }, $set: { lastUpdated: new Date() } }
        );
      }
      await reqDoc.save();
      emitEvent('supply.accepted', reqDoc);
    } else {
      emitEvent('supply.requested', reqDoc);
    }

    res.status(201).json({ request: reqDoc });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

exports.getRequests = async (req, res) => {
  const list = await SupplyRequest.find().populate('assignedWholesaler').sort({ createdAt: -1 });
  res.json({ requests: list });
};

// helper
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
