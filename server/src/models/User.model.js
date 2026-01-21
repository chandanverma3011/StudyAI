const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6,
        select: false
    },
    preferences: {
        studyHoursPerDay: { type: Number, default: 4 },
        breakDuration: { type: Number, default: 15 },
        preferredStudyTime: { type: String, default: 'morning' },
        weakSubjects: [String],
        strongSubjects: [String],
        studyGoals: String,
        examDates: [{
            subject: String,
            date: Date
        }],
        notificationPreferences: {
            email: { type: Boolean, default: true },
            browser: { type: Boolean, default: true },
            missedSessions: { type: Boolean, default: true },
            upcomingExams: { type: Boolean, default: true },
            dailyReminders: { type: Boolean, default: true }
        },
        // Study Debt System Preferences
        maxDailyDebtLoad: { type: Number, default: 60 }, // Max extra minutes per day to catch up
        burnoutProtection: { type: Boolean, default: true }, // Auto-pause debt if fatigue is high

        // Exam-Type Profile System
        activeExamProfile: { type: String, default: 'GENERAL' }, // ID or Type of active profile
        examProfiles: [{
            type: {
                type: String,
                enum: ['BOARD', 'COMPETITIVE', 'PRACTICAL', 'GENERAL'],
                default: 'GENERAL'
            },
            name: { type: String, required: true }, // e.g., "JEE Mains", "CBSE Class 12"
            targetDate: Date,
            subjects: [String], // Subjects specific to this exam profile
            priorityLevel: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW'], default: 'MEDIUM' }
        }]
    },
    pushSubscription: {
        endpoint: String,
        keys: {
            p256dh: String,
            auth: String
        }
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});



// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
