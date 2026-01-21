const mongoose = require('mongoose');

const studySessionSchema = new mongoose.Schema({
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
    plan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Plan'
    },
    startTime: {
        type: Date,
        default: Date.now
    },
    endTime: {
        type: Date
    },
    duration: {
        type: Number, // duration in minutes
        required: true
    },
    notes: {
        type: String
    },
    efficiency: {
        type: Number, // 1-10
        min: 1,
        max: 10
    }
}, {
    timestamps: true
});

const StudySession = mongoose.model('StudySession', studySessionSchema);

module.exports = StudySession;
