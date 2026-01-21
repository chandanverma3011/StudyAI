const Subject = require('../models/Subject.model');

// @desc    Get all subjects for user
// @route   GET /api/subjects
// @access  Private
const getSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({ user: req.user._id });
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new subject
// @route   POST /api/subjects
// @access  Private
// @desc    Create new subject
// @route   POST /api/subjects
// @access  Private
const createSubject = async (req, res) => {
    try {
        console.log('Create Subject Body:', req.body); // DEBUG LOG
        // Validate required fields
        const { difficultyLevel, priorityWeight, deadline, examDate, hoursPerWeek, name } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Subject name is required' });
        }
        if (!hoursPerWeek) {
            return res.status(400).json({ message: 'Hours per week is required' });
        }
        if (difficultyLevel && (difficultyLevel < 1 || difficultyLevel > 5)) {
            return res.status(400).json({ message: 'difficultyLevel must be between 1 and 5' });
        }
        if (priorityWeight && priorityWeight < 0) {
            return res.status(400).json({ message: 'priorityWeight must be non-negative' });
        }
        // Create subject
        const subject = await Subject.create({
            ...req.body,
            user: req.user._id
        });
        res.status(201).json(subject);
    } catch (error) {
        console.error('Create Subject Error:', error); // DEBUG LOG
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create bulk subjects
// @route   POST /api/subjects/bulk
// @access  Private
const createBulkSubjects = async (req, res) => {
    try {
        const subjectsData = req.body.subjects.map(subject => ({
            ...subject,
            user: req.user._id
        }));

        const subjects = await Subject.insertMany(subjectsData);
        res.status(201).json(subjects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update subject
// @route   PUT /api/subjects/:id
// @access  Private
const updateSubject = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);

        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        // Check ownership
        if (subject.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Validate fields if present
        const { difficultyLevel, priorityWeight, deadline, examDate } = req.body;
        if (difficultyLevel && (difficultyLevel < 1 || difficultyLevel > 5)) {
            return res.status(400).json({ message: 'difficultyLevel must be between 1 and 5' });
        }
        if (priorityWeight && priorityWeight < 0) {
            return res.status(400).json({ message: 'priorityWeight must be non-negative' });
        }
        const updatedSubject = await Subject.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedSubject);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete subject
// @route   DELETE /api/subjects/:id
// @access  Private
const deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);

        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        // Check ownership
        if (subject.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await subject.deleteOne();
        res.json({ message: 'Subject removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSubjects, createSubject, updateSubject, deleteSubject, createBulkSubjects };
