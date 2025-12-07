const router = require("express").Router();
const { registerPharmacy, getMyPharmacy } = require("../controllers/pharmacyController");
const auth = require("../middleware/auth");

router.post("/register", auth("pharmacy"), registerPharmacy);
router.get("/me", auth("pharmacy"), getMyPharmacy);

module.exports = router;
