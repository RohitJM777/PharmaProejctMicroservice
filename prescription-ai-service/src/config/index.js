const dotenv = require("dotenv");
dotenv.config();

module.exports = {
  PORT: process.env.PORT || 4300,
  UPLOAD_DIR: process.env.UPLOAD_DIR || "uploads",
  OCR_LANG: process.env.OCR_LANG || "eng",
  // TESSERACT_PATH: process.env.TESSERACT_PATH || null
};
