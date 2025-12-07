const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { UPLOAD_DIR } = require("../config");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

const { handleParse } = require("../controllers/parseController");

// POST /api/parse
router.post("/parse", upload.single("file"), handleParse);

module.exports = router;
