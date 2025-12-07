import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("💾 Payment DB Connected");
  } catch (err) {
    console.error("❌ Payment DB Error:", err.message);
    process.exit(1);
  }
};

export default connectDB;
