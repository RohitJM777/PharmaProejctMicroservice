const fs = require("fs");
const path = require("path");
const { runOcr } = require("../utils/ocr");
const { parseLinesToMedicines } = require("../utils/parser");
const { UPLOAD_DIR } = require("../config");

// multer setup will be in routes (keeps controller pure)

async function handleParse(req, res) {
  try {
    if (!req.file) return res.status(400).json({ message: "file is required (form field: file)" });

    const filePath = req.file.path;

    // 1) Run OCR
    const rawText = await runOcr(filePath);

    // 2) Parse text to medicines
    const parsedMedicines = parseLinesToMedicines(rawText);

    // 3) Return response (and keep file stored for reference)
    res.json({
      success: true,
      originalFilePath: filePath,
      rawText,
      parsedMedicines
    });

  } catch (err) {
    console.error("parse error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { handleParse };
