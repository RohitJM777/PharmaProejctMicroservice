const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./src/config/db");
const userRoutes = require("./src/routes/userRoutes");
const { urlencoded } = require("body-parser");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use(urlencoded({extended:true}))
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", userRoutes);

// Health Check
app.get("/", (req, res) => res.send("User Service Running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`User Service running on port ${PORT}`));
