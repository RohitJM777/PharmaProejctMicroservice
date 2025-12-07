const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { PORT, UPLOAD_DIR } = require("./config");

const parseRoutes = require("./routes/parseRoutes");

const app = express();
app.use(cors());
app.use(express.json());

// ensure upload dir exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// static serve uploaded files (optional)
app.use("/uploads", express.static(path.join(__dirname, "..", UPLOAD_DIR)));

app.use("/api", parseRoutes);

app.get("/", (req, res) => res.send("Prescription AI Service running"));

app.listen(PORT, () => {
  console.log(`Prescription AI Service listening on port ${PORT}`);
});
