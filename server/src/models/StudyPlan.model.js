const mongoose = require('mongoose');

const studyPlanSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: String,
    aiReasoning: String, // Justification for why this task was scheduled
    scheduledDate: {
        type: Date,
        required: true
    },
    startTime: String,
    endTime: String,
    duration: Number, // in minutes
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed', 'skipped'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    understandingLevel: {
        type: String,
        enum: ['struggled', 'understood', 'mastered'],
        default: 'understood'
    },
    isRescheduled: {
        type: Boolean,
        default: false
    },
    completedAt: Date,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('StudyPlan', studyPlanSchema);
