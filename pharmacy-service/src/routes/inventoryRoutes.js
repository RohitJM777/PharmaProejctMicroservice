const router = require("express").Router();
const { addStock, getPharmacyInventory } = require("../controllers/inventoryController");
const auth = require("../middleware/auth");

router.post("/add", auth("pharmacy"), addStock);
router.get("/:id", auth("pharmacy"), getPharmacyInventory);

module.exports = router;
