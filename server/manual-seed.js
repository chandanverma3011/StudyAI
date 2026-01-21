
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./src/models/User.model');
const Subject = require('./src/models/Subject.model');
const StudyDebt = require('./src/models/StudyDebt.model');
const Progress = require('./src/models/Progress.model');

const seedData = async () => {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        // 1. Get User
        const user = await User.findOne();
        if (!user) {
            console.error('No user found! Please register a user first.');
            process.exit(1);
        }
        console.log(`Seeding data for user: ${user.name} (${user.email})`);

        // 2. Clear old data
        await Subject.deleteMany({ user: user._id });
        await StudyDebt.deleteMany({ user: user._id });
        await Progress.deleteMany({ user: user._id });
        console.log('Cleared existing data.');

        // 3. Create Subjects
        const subjects = await Subject.insertMany([
            { user: user._id, name: 'Maths', color: '#00BCF2', difficultyLevel: 4, priorityWeight: 1.5, hoursPerWeek: 5 },
            { user: user._id, name: 'Physics', color: '#ff4d4d', difficultyLevel: 5, priorityWeight: 1.2, hoursPerWeek: 4 },
            { user: user._id, name: 'Computer Science', color: '#2BAD60', difficultyLevel: 3, priorityWeight: 1.0, hoursPerWeek: 3 }
        ]);
        console.log('Created 3 Subjects.');

        // 4. Create Debt
        const dummyDebts = [
            { minutes: 45, severity: 8, subject: subjects[0] }, // Maths
            { minutes: 30, severity: 5, subject: subjects[1] }, // Physics
            { minutes: 15, severity: 3, subject: subjects[2] }  // CS
        ];

        for (const d of dummyDebts) {
            await StudyDebt.create({
                user: user._id,
                subject: d.subject._id,
                minutesOwed: d.minutes,
                severityScore: d.severity,
                status: 'active'
            });
        }
        console.log('Created 3 Active Debts.');

        // 5. Create Progress
        const today = new Date();
        for (let i = 0; i < 5; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            await Progress.create({
                user: user._id,
                date: date,
                hoursStudied: Math.random() * 4 + 1,
                tasksCompleted: Math.floor(Math.random() * 3) + 1,
                focusScore: Math.floor(Math.random() * 5) + 5,
                subject: subjects[i % subjects.length]._id
            });
        }
        console.log('Created 5 Days of Progress.');

        console.log('✅ SEEDING COMPLETE');
        process.exit(0);

    } catch (error) {
        console.error('Seed Error:', error);
        process.exit(1);
    }
};

seedData();
