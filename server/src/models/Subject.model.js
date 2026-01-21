const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Please provide a subject name'],
        trim: true
    },
    difficultyLevel: { type: Number, min: 1, max: 5, required: true },
    hoursPerWeek: {
        type: Number,
        required: [true, 'Please specify hours per week'],
        min: 1
    },
    priorityWeight: { type: Number, default: 1 },
    deadline: { type: Date },
    examDate: { type: Date },
    color: {
        type: String,
        default: 'blue'
    },
    topics: [{
        name: String,
        completed: { type: Boolean, default: false }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Subject', subjectSchema);
