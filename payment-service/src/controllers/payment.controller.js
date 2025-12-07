import paymentService from "../services/payment.service.js";

export const initiatePayment = async (req, res) => {
  try {
    const data = await paymentService.createPayment(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updatePaymentStatus = async (req, res) => {
  try {
    const data = await paymentService.updateStatus(req.body);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const processRefund = async (req, res) => {
  try {
    const data = await paymentService.refund(req.body);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
