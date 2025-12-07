const router = require("express").Router();
const auth = require("../middleware/auth");

const { assignDelivery } = require("../controllers/deliveryController");

router.post("/assign", auth("delivery_admin"), assignDelivery);

module.exports = router;
