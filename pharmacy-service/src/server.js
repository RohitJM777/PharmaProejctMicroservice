const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/pharmacy", require("./routes/pharmacyRoutes"));
app.use("/api/medicines", require("./routes/medicineRoutes"));
app.use("/api/inventory", require("./routes/inventoryRoutes"));

// Database
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Pharmacy Service DB Connected"))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 4002;
app.listen(PORT, () => console.log(`Pharmacy Service running at ${PORT}`));
