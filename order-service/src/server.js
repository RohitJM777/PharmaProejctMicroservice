const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/delivery", require("./routes/deliveryRoutes"));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Order Service DB Connected"))
  .catch(err => console.log(err));

const PORT = process.env.PORT || 4003;
app.listen(PORT, () => console.log(`Order Service running on port ${PORT}`));
