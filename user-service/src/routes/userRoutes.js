const express = require("express");
const router = express.Router();
const { register, login, getProfile } = require("../controllers/userController");
const { uploadPrescription } = require("../controllers/userController");

const auth = require('../middlewares/auth'); // protect middleware
const multer = require('multer');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'));
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB max

router.post("/register", register);
router.post("/login", login);
router.get("/profile", auth(), getProfile);
router.post("/prescriptions/upload", auth("patient"), uploadPrescription);
router.post('/prescriptions/upload', auth('patient'), upload.single('file'), uploadPrescription);



module.exports = router;

