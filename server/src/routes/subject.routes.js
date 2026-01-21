const express = require('express');
const router = express.Router();
const {
    getSubjects,
    createSubject,
    updateSubject,
    deleteSubject,
    createBulkSubjects
} = require('../controllers/subject.controller');
const { protect } = require('../middlewares/auth.middleware');

router.route('/')
    .get(protect, getSubjects)
    .post(protect, createSubject);

router.post('/bulk', protect, createBulkSubjects);

router.route('/:id')
    .put(protect, updateSubject)
    .delete(protect, deleteSubject);

module.exports = router;
