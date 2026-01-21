const express = require('express');
const router = express.Router();
const { getStats, getWeeklyActivity } = require('../controllers/progress.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/stats', protect, getStats);
router.get('/weekly', protect, getWeeklyActivity);

module.exports = router;
