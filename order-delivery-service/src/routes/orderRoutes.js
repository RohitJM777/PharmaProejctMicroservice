const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
// auth middleware can be added to protect endpoints
// e.g., const auth = require('../middleware/auth');

router.post('/place', orderController.placeOrder);
router.get('/patient/:patientId', orderController.getOrdersForPatient);
router.get('/pharmacy/:pharmacyId', orderController.getOrdersForPharmacy);
router.put('/:orderId/status', orderController.updateOrderStatus);

module.exports = router;
