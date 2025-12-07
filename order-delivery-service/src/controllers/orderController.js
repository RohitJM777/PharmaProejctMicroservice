const Order = require('../models/Order');
const Pharmacy = require('../models/Pharmacy');
const Inventory = require('../models/Inventory');
const mongoose = require('mongoose');

/**
 * Haversine distance (in kilometers)
 */
const haversineDistanceKm = (lat1, lon1, lat2, lon2) => {
  const toRad = v => (v * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

/**
 * Place order endpoint
 * body: { patient, items: [{ medicineId, name, quantity, price }], prescription(optional), location: {lat,lng}, critical: bool }
 */
exports.placeOrder = async (req, res) => {
  try {
    const { patient, items, prescription, location, critical } = req.body;

    if (!items || !items.length) return res.status(400).json({ message: 'No items in order' });

    // 1. Find pharmacies and their inventory that can cover the items
    // We'll search pharmacies within DB and compute candidates based on stock.
    const pharmacies = await Pharmacy.find({ approved: true }).lean();

    // For each pharmacy compute if it can fully satisfy the order
    const pharmacyScores = [];

    for (const pharm of pharmacies) {
      let canFullfill = true;
      // for each item check inventory
      for (const it of items) {
        const inv = await Inventory.findOne({ pharmacy: pharm._id, medicine: it.medicineId });
        const stock = inv ? inv.stock : 0;
        if (stock < it.quantity) {
          canFullfill = false;
          break;
        }
      }
      // compute distance if location provided
      let distanceKm = null;
      if (location && pharm.location && pharm.location.lat != null) {
        distanceKm = haversineDistanceKm(location.lat, location.lng, pharm.location.lat, pharm.location.lng);
      }
      pharmacyScores.push({ pharmacy: pharm, canFullfill, distanceKm });
    }

    // Prefer pharmacies which can fully fulfill. Among them choose closest.
    const fully = pharmacyScores.filter(p => p.canFullfill);
    let assignedPharmacy = null;

    if (fully.length > 0) {
      // choose by distance if available, otherwise first
      fully.sort((a,b) => {
        if (a.distanceKm == null) return 1;
        if (b.distanceKm == null) return -1;
        return a.distanceKm - b.distanceKm;
      });
      assignedPharmacy = fully[0].pharmacy;
    } else {
      // No single pharmacy can fully fulfill. Try to find closest pharmacy that can fulfill most items.
      // Simple strategy: pick pharmacy that covers maximum distinct items.
      let best = null;
      for (const p of pharmacyScores) {
        let coverCount = 0;
        for (const it of items) {
          const inv = await Inventory.findOne({ pharmacy: p.pharmacy._id, medicine: it.medicineId });
          if (inv && inv.stock >= 1) coverCount++;
        }
        if (!best || coverCount > best.coverCount || (coverCount === best.coverCount && (p.distanceKm ?? 9999) < (best.distanceKm ?? 9999))) {
          best = { pharmacy: p.pharmacy, coverCount, distanceKm: p.distanceKm };
        }
      }
      assignedPharmacy = best ? best.pharmacy : null;
    }

    // If still no pharmacy assigned, mark forwardedToWholesaler true
    const forwardedToWholesaler = assignedPharmacy ? false : true;

    // compute total price
    let totalPrice = 0;
    items.forEach(i => totalPrice += (i.price - (i.discount || 0)) * i.quantity);

    // Save order
    const order = await Order.create({
      patient,
      items,
      prescription: prescription || null,
      pharmacy: assignedPharmacy ? assignedPharmacy._id : null,
      totalPrice,
      critical: !!critical,
      forwardedToWholesaler
    });

    // If assignedPharmacy and pharmacy can cover some or all items, optionally decrement inventory here.
    // NOTE: recommended to let Pharmacy Service handle inventory updates (atomic & authoritative).
    // For demo we will decrement if fully fulfills.
    if (assignedPharmacy && !forwardedToWholesaler) {
      // check fullfill again
      const invChecks = await Promise.all(items.map(it => Inventory.findOne({ pharmacy: assignedPharmacy._id, medicine: it.medicineId })));
      const canFulfill = invChecks.every((inv, idx) => inv && inv.stock >= items[idx].quantity);
      if (canFulfill) {
        // decrement
        for (let idx=0; idx<items.length; idx++) {
          const it = items[idx];
          await Inventory.findOneAndUpdate(
            { pharmacy: assignedPharmacy._id, medicine: it.medicineId },
            { $inc: { stock: -it.quantity }, $set: { lastUpdated: new Date() } }
          );
        }
        order.status = 'accepted';
        await order.save();
      } else {
        // partial
        order.status = 'partial';
        await order.save();
      }
    }

    // If critical, set short ETA (algorithmic stub)
    if (critical) {
      order.deliveryEtaMinutes = 30; // sample immediate ETA
      await order.save();
    }

    // In production: emit socket event / notify pharmacy & patient
    // e.g., notificationService.emit('order_created', order)

    return res.status(201).json({ order });
  } catch (err) {
    console.error('placeOrder error', err);
    return res.status(500).json({ message: err.message });
  }
};

exports.getOrdersForPatient = async (req, res) => {
  try {
    const patientId = req.params.patientId || req.query.patientId || req.user?.id;
    const orders = await Order.find({ patient: patientId }).populate('pharmacy').populate('items.medicine');
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrdersForPharmacy = async (req, res) => {
  try {
    // pharmacy id must be passed (or resolved from user token)
    const pharmacyId = req.params.pharmacyId || req.user?.pharmacyId;
    const orders = await Order.find({ pharmacy: pharmacyId }).populate('patient').populate('items.medicine');
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    if (!['pending','accepted','partial','dispatched','delivered','cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const order = await Order.findByIdAndUpdate(orderId, { status, updatedAt: new Date() }, { new: true });
    // notify patient/pharmacy
    return res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
