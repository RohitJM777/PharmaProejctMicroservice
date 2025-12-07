import Payment from "../models/Payment.js";
import { v4 as uuidv4 } from "uuid";

class PaymentService {
  async createPayment({ orderId, userId, amount, method }) {
    const transactionId = uuidv4();

    const payment = await Payment.create({
      orderId,
      userId,
      amount,
      method,
      transactionId,
      status: method === "COD" ? "SUCCESS" : "PENDING",
    });

    return payment;
  }

  async updateStatus({ transactionId, status }) {
    const payment = await Payment.findOneAndUpdate(
      { transactionId },
      { status },
      { new: true }
    );

    return payment;
  }

  async refund({ transactionId }) {
    const refundId = uuidv4();

    const payment = await Payment.findOneAndUpdate(
      { transactionId },
      { status: "REFUNDED", refundId },
      { new: true }
    );

    return payment;
  }
}

export default new PaymentService();
