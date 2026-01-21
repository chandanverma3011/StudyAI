const nodemailer = require('nodemailer');
const webpush = require('web-push');
const Notification = require('../models/Notification.model');
const User = require('../models/User.model');
const StudyPlan = require('../models/StudyPlan.model');

// VAPID keys setup (using placeholder keys if not in ENV)
const publicVapidKey = process.env.VAPID_PUBLIC_KEY || 'BF7o0P_Uf0B9Lp-i8U7H_h2fA0jXoF7o0P_Uf0B9Lp-i8U7H_h2fA0jXo';
const privateVapidKey = process.env.VAPID_PRIVATE_KEY || 'private_key_placeholder';

try {
    if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
        webpush.setVapidDetails('mailto:support@studyai.com', publicVapidKey, privateVapidKey);
    }
} catch (e) {
    console.error('Web Push Init Sync Error');
}

const sendEmail = async (to, subject, text) => {
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.ethereal.email',
            port: process.env.SMTP_PORT || 587,
            auth: {
                user: process.env.SMTP_USER || 'studyai_notif',
                pass: process.env.SMTP_PASS || 'studyai_pass'
            }
        });

        await transporter.sendMail({
            from: '"StudyAI Notifications" <noreply@studyai.com>',
            to,
            subject,
            text,
            html: `<div style="font-family: sans-serif; padding: 20px; border-radius: 10px; border: 1px solid #eee;">
                    <h2 style="color: #4f46e5;">StudyAI Update</h2>
                    <p style="font-size: 16px; color: #374151;">${text}</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="font-size: 12px; color: #9ca3af;">You received this because notifications are enabled in your StudyAI profile.</p>
                   </div>`
        });
        return true;
    } catch (error) {
        console.error('Email Failed:', error.message);
        return false;
    }
};

const sendWebPush = async (user, payload) => {
    try {
        if (!user.pushSubscription?.endpoint) return false;
        await webpush.sendNotification(user.pushSubscription, JSON.stringify(payload));
        return true;
    } catch (error) {
        console.error('Push Failed:', error.message);
        return false;
    }
};

const createAndSendNotification = async (user, data) => {
    try {
        const prefs = user.preferences?.notificationPreferences || {};

        const notification = await Notification.create({
            user: user._id,
            ...data,
            channel: prefs.email && prefs.browser ? 'both' : (prefs.email ? 'email' : 'browser')
        });

        let emailSent = false;
        let pushSent = false;

        if (prefs.email) {
            emailSent = await sendEmail(user.email, data.title, data.message);
        }

        if (prefs.browser) {
            pushSent = await sendWebPush(user, { title: data.title, body: data.message });
        }

        notification.status = (emailSent || pushSent) ? 'sent' : 'failed';
        notification.sentAt = new Date();
        await notification.save();

        return notification;
    } catch (error) {
        console.error('Notification logic error:', error);
        return null;
    }
};

const processTriggers = async () => {
    try {
        const users = await User.find({});
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (const user of users) {
            const prefs = user.preferences?.notificationPreferences;
            if (!prefs) continue;

            // 1. Upcoming Exams
            if (prefs.upcomingExams && user.preferences.examDates?.length > 0) {
                const threeDaysFromNow = new Date();
                threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

                const upcoming = user.preferences.examDates.filter(e => {
                    const d = new Date(e.date);
                    return d > new Date() && d <= threeDaysFromNow;
                });

                for (const exam of upcoming) {
                    const todayKey = `exam_${exam.subject}_${today.toISOString()}`;
                    const exists = await Notification.findOne({ user: user._id, type: 'upcoming_exam', title: { $regex: exam.subject }, createdAt: { $gte: today } });

                    if (!exists) {
                        await createAndSendNotification(user, {
                            type: 'upcoming_exam',
                            title: `Exam Alert: ${exam.subject} 🎯`,
                            message: `Your exam for ${exam.subject} is approaching on ${new Date(exam.date).toLocaleDateString()}. Keep going!`
                        });
                    }
                }
            }

            // 2. Missed Sessions
            if (prefs.missedSessions) {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                yesterday.setHours(0, 0, 0, 0);
                const startOfToday = new Date(yesterday);
                startOfToday.setDate(startOfToday.getDate() + 1);

                const missed = await StudyPlan.countDocuments({
                    user: user._id,
                    status: 'pending',
                    scheduledDate: { $gte: yesterday, $lt: startOfToday }
                });

                if (missed > 0) {
                    const exists = await Notification.findOne({ user: user._id, type: 'missed_session', createdAt: { $gte: today } });
                    if (!exists) {
                        await createAndSendNotification(user, {
                            type: 'missed_session',
                            title: 'Missed Sessions Detected 🔄',
                            message: `You missed ${missed} tasks yesterday. AI has been notified to adjust your schedule.`
                        });
                    }
                }
            }

            // 3. Daily Reminders (Check based on preferred time)
            if (prefs.dailyReminders) {
                const currentHour = new Date().getHours();
                const prefTime = user.preferences.preferredStudyTime;

                let trigger = false;
                if (prefTime === 'morning' && currentHour === 8) trigger = true;
                if (prefTime === 'afternoon' && currentHour === 14) trigger = true;
                if (prefTime === 'evening' && currentHour === 19) trigger = true;

                if (trigger) {
                    const exists = await Notification.findOne({ user: user._id, type: 'daily_plan', createdAt: { $gte: today } });
                    if (!exists) {
                        await createAndSendNotification(user, {
                            type: 'daily_plan',
                            title: 'Ready to Study? 📚',
                            message: `Your personalized study plan for today is waiting for you. Let's start!`
                        });
                    }
                }
            }
        }
    } catch (e) {
        console.error('Trigger processing failed:', e);
    }
};

module.exports = { sendEmail, sendWebPush, processTriggers, createAndSendNotification };
