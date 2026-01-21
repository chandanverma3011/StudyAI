const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['daily_plan', 'upcoming_exam', 'missed_session', 'system'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    channel: {
        type: String,
        enum: ['email', 'browser', 'both'],
        default: 'browser'
    },
    status: {
        type: String,
        enum: ['pending', 'sent', 'failed', 'read'],
        default: 'pending'
    },
    relatedId: {
        type: mongoose.Schema.Types.ObjectId, // ID of the study plan or exam if applicable
        refPath: 'onModel'
    },
    onModel: {
        type: String,
        enum: ['StudyPlan', 'Subject']
    },
    scheduledFor: {
        type: Date,
        default: Date.now
    },
    sentAt: Date
}, {
    timestamps: true
});

module.exports = mongoose.model('Notification', notificationSchema);
