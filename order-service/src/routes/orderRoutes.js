const router = require("express").Router();
const auth = require("../middleware/auth");

const { createOrder } = require("../controllers/orderController");
const { assignPharmacy } = require("../controllers/assignmentController");

router.post("/create", auth("patient"), createOrder);
router.post("/assign-pharmacy", auth("system"), assignPharmacy);

module.exports = router;
