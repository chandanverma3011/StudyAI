const express = require('express');
const router = express.Router();
const { updateProfile, getProfile } = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

module.exports = router;
