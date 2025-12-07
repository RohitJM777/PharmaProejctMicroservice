const router = require('express').Router();
const { createWholesaler, listWholesalers } = require('../controllers/wholesalerController');

router.post('/', createWholesaler);
router.get('/', listWholesalers);

module.exports = router;
