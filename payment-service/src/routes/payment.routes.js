import express from "express";
import {
  initiatePayment,
  updatePaymentStatus,
  processRefund,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/initiate", initiatePayment);
router.post("/status/update", updatePaymentStatus);
router.post("/refund", processRefund);

export default router;
