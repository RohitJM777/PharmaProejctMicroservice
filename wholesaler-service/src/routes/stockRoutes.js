const router = require('express').Router();
const { upsertStock, searchStock } = require('../controllers/stockController');

router.post('/upsert', upsertStock);
router.get('/search', searchStock);

module.exports = router;
