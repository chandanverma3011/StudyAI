const StudyDebt = require('../models/StudyDebt.model');
const StudyPlan = require('../models/StudyPlan.model');

// @desc    Get user's active study debt
// @route   GET /api/debt
// @access  Private
const getActiveDebt = async (req, res) => {
    try {
        const debts = await StudyDebt.find({
            user: req.user._id,
            status: { $in: ['active', 'repaying'] }
        })
            .populate('subject', 'name color difficultyLevel')
            .sort({ severityScore: -1 });

        res.json(debts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Manually acknowledge debt (or system trigger)
// @route   POST /api/debt
// @access  Private
const createDebt = async (req, res) => {
    try {
        const { subjectId, minutesOwed, originalPlanId, severityScore } = req.body;

        const debt = await StudyDebt.create({
            user: req.user._id,
            subject: subjectId,
            originalPlan: originalPlanId,
            minutesOwed,
            severityScore: severityScore || 1,
            status: 'active'
        });

        res.status(201).json(debt);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Forgive/Clear a specific debt
// @route   PUT /api/debt/:id/forgive
// @access  Private
const forgiveDebt = async (req, res) => {
    try {
        const debt = await StudyDebt.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!debt) {
            return res.status(404).json({ message: 'Debt not found' });
        }

        debt.status = 'forgiven';
        await debt.save();

        res.json({ message: 'Debt forgiven', debt });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Seed dummy data for demonstration (Subjects, Debt, Progress)
// @route   POST /api/debt/seed
// @access  Private
const seedDebt = async (req, res) => {
    try {
        const Subject = require('../models/Subject.model');
        const Progress = require('../models/Progress.model');
        let subjects = await Subject.find({ user: req.user._id });

        // 1. Auto-create subjects if missing
        if (subjects.length === 0) {
            subjects = await Subject.insertMany([
                { user: req.user._id, name: 'Maths', color: '#00BCF2', difficultyLevel: 4, priorityWeight: 1.5 },
                { user: req.user._id, name: 'Physics', color: '#ff4d4d', difficultyLevel: 5, priorityWeight: 1.2 },
                { user: req.user._id, name: 'Computer Science', color: '#2BAD60', difficultyLevel: 3, priorityWeight: 1.0 }
            ]);
        }

        // 2. Create Dummy Debt
        const dummyDebts = [
            { minutes: 45, severity: 8, subject: subjects[0] }, // Maths
            { minutes: 30, severity: 5, subject: subjects[1] || subjects[0] }, // Physics
            { minutes: 15, severity: 3, subject: subjects[2] || subjects[0] } // CS
        ];

        await StudyDebt.deleteMany({ user: req.user._id }); // Clear existing

        for (const d of dummyDebts) {
            await StudyDebt.create({
                user: req.user._id,
                subject: d.subject._id,
                minutesOwed: d.minutes,
                severityScore: d.severity,
                status: 'active'
            });
        }

        // 3. Create Dummy Progress (Last 5 days)
        await Progress.deleteMany({ user: req.user._id }); // Clear existing
        const today = new Date();
        for (let i = 0; i < 5; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            await Progress.create({
                user: req.user._id,
                date: date,
                hoursStudied: Math.random() * 4 + 1, // 1-5 hours
                tasksCompleted: Math.floor(Math.random() * 3) + 1,
                focusScore: Math.floor(Math.random() * 5) + 5, // 5-10 score
                subject: subjects[i % subjects.length]._id
            });
        }

        res.json({ message: 'Full demo ecosystem created (Subjects, Debt, Progress)' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getActiveDebt, createDebt, forgiveDebt, seedDebt };
