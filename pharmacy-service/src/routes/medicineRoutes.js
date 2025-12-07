const router = require("express").Router();
const { uploadImage, createMedicine, getAllMedicines } = require("../controllers/medicineController");
const auth = require("../middleware/auth");

router.post("/create", auth("admin"), uploadImage, createMedicine);
router.get("/all", getAllMedicines);

module.exports = router;
