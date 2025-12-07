import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import paymentRoutes from "./routes/payment.routes.js";

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/payments", paymentRoutes);

app.get("/", (req, res) => {
  res.send("Payment Service is Running...");
});

export default app;
