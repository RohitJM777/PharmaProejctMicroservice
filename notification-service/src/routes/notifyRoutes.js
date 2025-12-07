const router = require('express').Router();
const { handleEvent, health } = require('../controllers/notifyController');

router.post('/event', handleEvent);
router.get('/health', health);

module.exports = router;
