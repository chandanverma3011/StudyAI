const express = require('express');
const router = express.Router();
const {
    getPlans,
    createPlan,
    updatePlan,
    completePlan,
    generateAutoPlan
} = require('../controllers/planner.controller');
const { protect } = require('../middlewares/auth.middleware');

router.route('/')
    .get(protect, getPlans)
    .post(protect, createPlan);

router.post('/generate', protect, generateAutoPlan);
router.put('/:id', protect, updatePlan);
router.post('/:id/complete', protect, completePlan);

module.exports = router;
