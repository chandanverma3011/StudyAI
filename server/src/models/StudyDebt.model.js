const mongoose = require('mongoose');

const studyDebtSchema = new mongoose.Schema({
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
    originalPlan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'StudyPlan'
    },

    // Quantum of Debt
    minutesOwed: {
        type: Number,
        required: true,
        min: 0
    },
    severityScore: {
        type: Number,
        default: 1,
        min: 1,
        max: 10
    },

    // Lifecycle
    status: {
        type: String,
        enum: ['active', 'repaying', 'paid', 'forgiven'],
        default: 'active'
    },

    // Repayment History
    repaymentSchedule: [{
        date: { type: Date, required: true },
        minutesAllocated: { type: Number, required: true },
        status: {
            type: String,
            enum: ['pending', 'completed', 'skipped'],
            default: 'pending'
        }
    }],

    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Calculate remaining balance virtual
studyDebtSchema.virtual('remainingBalance').get(function () {
    const repaid = this.repaymentSchedule
        .filter(s => s.status === 'completed')
        .reduce((sum, s) => sum + s.minutesAllocated, 0);
    return Math.max(0, this.minutesOwed - repaid);
});

module.exports = mongoose.model('StudyDebt', studyDebtSchema);
