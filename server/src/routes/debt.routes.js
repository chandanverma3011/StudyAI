const express = require('express');
const router = express.Router();
const { getActiveDebt, createDebt, forgiveDebt } = require('../controllers/debt.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/', protect, getActiveDebt);
router.post('/', protect, createDebt);
router.put('/:id/forgive', protect, forgiveDebt);
router.post('/seed', protect, require('../controllers/debt.controller').seedDebt);

module.exports = router;
