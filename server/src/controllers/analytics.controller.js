const { GoogleGenerativeAI } = require('@google/generative-ai');
const StudyDebt = require('../models/StudyDebt.model');
const Progress = require('../models/Progress.model');
const Subject = require('../models/Subject.model');
const StudyPlan = require('../models/StudyPlan.model');

// @desc    Get AI Insight for Dashboard
// @route   GET /api/analytics/insight
// @access  Private
const getAiInsight = async (req, res) => {
    try {
        // 1. Gather Context Data
        const debts = await StudyDebt.find({ user: req.user._id, status: 'active' });
        const totalDebt = debts.reduce((acc, d) => acc + d.minutesOwed, 0);

        const subjects = await Subject.find({ user: req.user._id });
        const weakSubjects = subjects.filter(s => s.difficultyLevel > 3).map(s => s.name);

        const recentProgress = await Progress.find({
            user: req.user._id,
            date: { $gte: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) }
        });

        const avgFocus = recentProgress.length > 0
            ? recentProgress.reduce((acc, p) => acc + (p.focusScore || 5), 0) / recentProgress.length
            : 0;

        // 2. Prepare AI Prompt
        const prompt = `
            Act as an elite study coach. Analyze this student's status and generate a SINGLE, short, high-impact "Focus Tip" or "Insight".
            
            STUDENT STATUS:
            - Active Study Debt: ${totalDebt} minutes (Missed time).
            - Weak Subjects: ${weakSubjects.join(', ') || 'None found'}.
            - Recent Focus Score (1-10): ${avgFocus.toFixed(1)}/10.
            - Time of Day: ${new Date().getHours()}:00.

            LOGIC:
            - If Debt > 30, motivate them to clear it (Call it "Recovery Mode").
            - If Focus is Low (< 5), suggest a "Micropause" or "Pomodoro Reset".
            - If Weak Subjects exist, suggest a "Targeted Attack" on one.
            - If everything is good, give a "Flow State" tip.

            OUTPUT FORMAT (Strict JSON, no markdown):
            {
                "title": "Short Headline (max 4 words)",
                "message": "One punchy sentence explaining the tip. (max 20 words)",
                "action": "Button Label (max 3 words)"
            }
        `;

        // 3. Call Gemini
        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        if (!apiKey) {
            // Fallback if no API key
            return res.json({
                title: "Keep Going!",
                message: "Consistency is key. You're doing great.",
                action: "View Schedule"
            });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text();

        // Safe JSON parsing
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const insight = JSON.parse(text);

        res.json(insight);

    } catch (error) {
        console.error('Insight Generation Error Details:', error.message);

        // Return 200 with fallback to avoid breaking dashboard, but log the issue
        res.json({
            title: "Focus Tip",
            message: error.message?.includes('429')
                ? "Your AI insight limit is reached. Start your session manually!"
                : "Take a deep breath and start your most important task.",
            action: "Start Session"
        });
    }
};

module.exports = { getAiInsight };
