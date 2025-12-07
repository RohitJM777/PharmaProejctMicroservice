const Tesseract = require("tesseract.js");
const { OCR_LANG } = require("../config");

async function runOcr(filePath) {
  // tesseract.js creates worker instances internally
  // For small loads this is fine; for heavy production, create worker pool.
  const { data } = await Tesseract.recognize(filePath, OCR_LANG, {
    logger: m => {
      /* optional progress logger: console.log(m) */
    }
  });
  return data.text; // raw recognized text
}

module.exports = { runOcr };
