const Progress = require('../models/Progress.model');
const StudyPlan = require('../models/StudyPlan.model');
const Subject = require('../models/Subject.model');

// @desc    Get user statistics
// @route   GET /api/progress/stats
// @access  Private
// @desc    Get user statistics
// @route   GET /api/progress/stats
// @access  Private
const getStats = async (req, res) => {
    try {
        const totalPlans = await StudyPlan.countDocuments({ user: req.user._id });
        const completedPlans = await StudyPlan.countDocuments({
            user: req.user._id,
            status: 'completed'
        });

        // Last 30 days progress for consistency score
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);

        const recentProgress = await Progress.find({
            user: req.user._id,
            date: { $gte: thirtyDaysAgo }
        }).sort({ date: -1 });

        // Calculate Consistency Score (%)
        const activeDays = new Set(recentProgress.map(p => p.date.toISOString().split('T')[0])).size;
        const consistencyScore = Math.round((activeDays / 30) * 100);

        const totalHours = recentProgress.reduce((sum, p) => sum + p.hoursStudied, 0);
        const avgFocusScore = recentProgress.length > 0
            ? recentProgress.reduce((sum, p) => sum + p.focusScore, 0) / recentProgress.length
            : 0;

        const subjectsCount = await Subject.countDocuments({ user: req.user._id });

        // Subject Performance Breakdown
        const subjectStats = await StudyPlan.aggregate([
            { $match: { user: req.user._id, status: 'completed' } },
            { $lookup: { from: 'subjects', localField: 'subject', foreignField: '_id', as: 'subjectInfo' } },
            { $unwind: '$subjectInfo' },
            {
                $group: {
                    _id: '$subjectInfo.name',
                    avgUnderstanding: {
                        $avg: {
                            $switch: {
                                branches: [
                                    { case: { $eq: ['$understandingLevel', 'mastered'] }, then: 100 },
                                    { case: { $eq: ['$understandingLevel', 'understood'] }, then: 70 },
                                    { case: { $eq: ['$understandingLevel', 'struggled'] }, then: 30 }
                                ],
                                default: 50
                            }
                        }
                    },
                    totalHours: { $sum: { $divide: ['$duration', 60] } }
                }
            }
        ]);

        res.json({
            totalPlans,
            completedPlans,
            completionRate: totalPlans > 0 ? Math.round((completedPlans / totalPlans) * 100) : 0,
            totalHours: Number(totalHours.toFixed(1)),
            subjectsCount,
            avgFocusScore: avgFocusScore.toFixed(1),
            consistencyScore,
            subjectPerformance: subjectStats.map(s => ({
                name: s._id,
                score: Math.round(s.avgUnderstanding),
                hours: Number(s.totalHours.toFixed(1))
            }))
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get weekly activity (Planned vs Actual)
// @route   GET /api/progress/weekly
// @access  Private
const getWeeklyActivity = async (req, res) => {
    try {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const result = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDay = new Date(date);
            nextDay.setDate(date.getDate() + 1);

            // Planned: All pending + completed tasks for that day
            const plannedTasks = await StudyPlan.find({
                user: req.user._id,
                scheduledDate: { $gte: date, $lt: nextDay }
            });

            // Actual: From Progress model
            const actualProgress = await Progress.find({
                user: req.user._id,
                date: { $gte: date, $lt: nextDay }
            });

            const plannedHours = plannedTasks.reduce((sum, t) => sum + (t.duration / 60), 0);
            const actualHours = actualProgress.reduce((sum, p) => sum + p.hoursStudied, 0);

            result.push({
                name: days[date.getDay()],
                planned: Number(plannedHours.toFixed(1)),
                actual: Number(actualHours.toFixed(1)),
                date: date.toISOString().split('T')[0]
            });
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getStats, getWeeklyActivity };
