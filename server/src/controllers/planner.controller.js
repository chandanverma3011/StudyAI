const StudyPlan = require('../models/StudyPlan.model');
const Subject = require('../models/Subject.model');
const Progress = require('../models/Progress.model');
const StudyDebt = require('../models/StudyDebt.model');
const aiService = require('../services/aiService');

// @desc    Get all study plans for user
// @route   GET /api/plans
// @access  Private
const getPlans = async (req, res) => {
    try {
        const plans = await StudyPlan.find({ user: req.user._id })
            .populate('subject', 'name color')
            .sort({ scheduledDate: 1 });
        res.json(plans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Generate AI Study Plan
// @route   POST /api/plans/generate
// @access  Private
const generateAutoPlan = async (req, res) => {
    try {
        const subjects = await Subject.find({ user: req.user._id });
        if (!subjects || subjects.length === 0) {
            return res.status(400).json({ message: 'No subjects found. Add subjects before generating a plan.' });
        }

        // Fetch recent progress to aid AI adaptation
        const recentProgress = await Progress.find({
            user: req.user._id,
            date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }).sort({ date: -1 });

        // Fetch missed tasks (pending and in the past)
        const yesterday = new Date();
        yesterday.setHours(0, 0, 0, 0);

        const missedTasks = await StudyPlan.find({
            user: req.user._id,
            status: 'pending',
            scheduledDate: { $lt: new Date(new Date().setUTCHours(0, 0, 0, 0)) }
        }).populate('subject', 'name');

        // Fetch struggled tasks (recently completed with 'struggled' level)
        const struggledTasks = await StudyPlan.find({
            user: req.user._id,
            status: 'completed',
            understandingLevel: 'struggled',
            completedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }).populate('subject', 'name');

        // Fetch ACTIVE DEBT
        const activeDebt = await StudyDebt.find({
            user: req.user._id,
            status: { $in: ['active', 'repaying'] }
        }).populate('subject', 'name');

        console.log(`Generating adaptive plan for user: ${req.user.email}`);
        const plan = await aiService.generateAdaptivePlan(
            req.user,
            subjects,
            7,
            recentProgress,
            7,
            recentProgress,
            { missedTasks, struggledTasks },
            activeDebt
        );

        if (!plan || !Array.isArray(plan) || plan.length === 0) {
            console.error('AI Service returned empty or invalid plan');
            return res.status(500).json({ message: 'AI failed to generate a valid study plan. Please check your subject goals and try again.' });
        }

        // Clear existing future pending plans
        const startOfToday = new Date();
        startOfToday.setUTCHours(0, 0, 0, 0);

        await StudyPlan.deleteMany({
            user: req.user._id,
            status: 'pending',
            scheduledDate: { $gte: startOfToday }
        });

        // Add 'isRescheduled' flag to tasks
        const planWithFlags = plan.map(p => {
            const isMissed = missedTasks.some(m =>
                m.title === p.title &&
                m.subject?._id?.toString() === p.subject?.toString()
            );
            return { ...p, isRescheduled: isMissed };
        });

        const createdPlans = await StudyPlan.insertMany(planWithFlags);
        res.status(201).json(createdPlans);
    } catch (error) {
        console.error('PLAN GENERATION ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create study plan
// @route   POST /api/plans
// @access  Private
const createPlan = async (req, res) => {
    try {
        const plan = await StudyPlan.create({
            ...req.body,
            user: req.user._id
        });
        res.status(201).json(plan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update study plan
// @route   PUT /api/plans/:id
// @access  Private
const updatePlan = async (req, res) => {
    try {
        const plan = await StudyPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({ message: 'Plan not found' });
        }

        if (plan.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updatedPlan = await StudyPlan.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedPlan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Mark plan as complete
// @route   POST /api/plans/:id/complete
// @access  Private
const completePlan = async (req, res) => {
    try {
        const plan = await StudyPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({ message: 'Plan not found' });
        }

        if (plan.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (plan.status === 'completed') {
            return res.status(400).json({ message: 'Plan already completed' });
        }

        if (req.body.understandingLevel) {
            plan.understandingLevel = req.body.understandingLevel;
        }

        // DEBT LOGIC: Check for partial completion or skipped
        const actualDuration = req.body.minutesStudied || (plan.duration || 0);
        const plannedDuration = plan.duration || 60;
        const minutesLost = Math.max(0, plannedDuration - actualDuration);

        // If skipped or significantly incomplete (>10 mins lost)
        if (req.body.status === 'skipped' || minutesLost > 10) {
            plan.status = req.body.status === 'skipped' ? 'skipped' : 'completed';

            // Calculate Severity
            const subject = await Subject.findById(plan.subject);
            let severity = subject.priorityWeight || 1;

            // Boost severity if exam is close
            if (subject.examDate) {
                const daysToExam = Math.ceil((new Date(subject.examDate) - new Date()) / (1000 * 60 * 60 * 24));
                if (daysToExam <= 2) severity *= 2;
                else if (daysToExam <= 7) severity *= 1.5;
            }

            await StudyDebt.create({
                user: req.user._id,
                subject: plan.subject,
                originalPlan: plan._id,
                minutesOwed: minutesLost,
                severityScore: Math.min(10, severity)
            });
            console.log(`Debt Created: ${minutesLost} mins for ${subject.name}`);
        } else {
            plan.status = 'completed';

            // DEBT REPAYMENT LOGIC
            // If this was a recovery session (or just extra work), check if we can pay off debt
            if (plan.status === 'completed') {
                const debts = await StudyDebt.find({
                    user: req.user._id,
                    subject: plan.subject,
                    status: { $in: ['active', 'repaying'] }
                }).sort({ createdAt: 1 }); // Pay off oldest debt first

                let remainingMinutesToPay = actualDuration;

                for (const debt of debts) {
                    if (remainingMinutesToPay <= 0) break;

                    if (debt.minutesOwed <= remainingMinutesToPay) {
                        // Full Payoff of this debt chunk
                        remainingMinutesToPay -= debt.minutesOwed;
                        debt.minutesOwed = 0;
                        debt.status = 'paid';
                        await debt.save();
                    } else {
                        // Partial Payoff
                        debt.minutesOwed -= remainingMinutesToPay;
                        debt.status = 'repaying';
                        await debt.save();
                        remainingMinutesToPay = 0;
                    }
                }
            }
        }

        await plan.save();

        // Record Progress
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let progress = await Progress.findOne({
            user: req.user._id,
            date: today
        });

        if (!progress) {
            progress = await Progress.create({
                user: req.user._id,
                date: today,
                hoursStudied: (plan.duration || 0) / 60,
                tasksCompleted: 1,
                subject: plan.subject
            });
        } else {
            progress.hoursStudied += (plan.duration || 0) / 60;
            progress.tasksCompleted += 1;
            await progress.save();
        }

        res.json(plan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPlans, createPlan, updatePlan, completePlan, generateAutoPlan };

