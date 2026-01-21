const express = require('express');
const router = express.Router();
const { sendMessage } = require('../controllers/chat.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/', protect, sendMessage);

module.exports = router;
