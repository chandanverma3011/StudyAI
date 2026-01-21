const express = require('express');
const router = express.Router();
const { getAiInsight } = require('../controllers/analytics.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/insight', protect, getAiInsight);

module.exports = router;
