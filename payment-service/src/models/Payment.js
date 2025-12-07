import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true },
    userId: { type: String, required: true },

    amount: { type: Number, required: true },
    method: { type: String, enum: ["CARD", "UPI", "WALLET", "COD"], required: true },

    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED"],
      default: "PENDING",
    },

    transactionId: { type: String },
    provider: { type: String }, // Razorpay / Stripe (in future)

    refundId: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
