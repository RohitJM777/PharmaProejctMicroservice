import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5006;

connectDB();

app.listen(PORT, () => {
  console.log(`🚀 Payment Service running on port ${PORT}`);
});
