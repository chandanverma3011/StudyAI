const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Enhanced AI generation using Google Gemini Pro
 */
const generateGeminiPlan = async (user, subjects, days, recentProgress, adaptiveData, activeDebt = []) => {
    try {
        const apiKey = (process.env.GEMINI_API_KEY || '').trim();
        const genAI = new GoogleGenerativeAI(apiKey);

        const prompt = `
            You are an expert AI Study Planner. Create a personalized, adaptive 7-day study schedule for a student.
            
            STUDENT PROFILE:
            - Study Hours/Day: ${user.preferences.studyHoursPerDay}
            - Preferred Time: ${user.preferences.preferredStudyTime}
            - Subjects: ${subjects.map(s => `${s.name} (Difficulty: ${s.difficultyLevel || 3}/5, Priority: ${s.priorityWeight || 1}, Goal: ${s.hoursPerWeek || 5}h/week, Topics: ${s.topics?.map(t => t.name).join(', ') || 'General'}`).join(' | ')}
            - Weak Areas: ${user.preferences.weakSubjects?.join(', ') || 'None'}
            - Strong Areas: ${user.preferences.strongSubjects?.join(', ') || 'None'}
            - Study Goals: ${user.preferences.studyGoals || 'General improvement'}
            - ACTIVE EXAM MODE: ${user.preferences.activeExamProfile || 'GENERAL'}
            - Deadlines & Exams: ${subjects
                .map(s => {
                    const parts = [];
                    if (s.deadline) parts.push(`Deadline: ${new Date(s.deadline).toLocaleDateString()}`);
                    if (s.examDate) parts.push(`Exam: ${new Date(s.examDate).toLocaleDateString()}`);
                    return parts.length > 0 ? `${s.name} (${parts.join(', ')})` : null;
                })
                .filter(Boolean)
                .join(' | ') || 'None'}
            - Global Exam Dates: ${user.preferences.examDates?.map(e => `${e.subject} on ${new Date(e.date).toLocaleDateString()}`).join(', ') || 'None'}
            - Recent Progress (Last 7 days): ${recentProgress?.length > 0
                ? recentProgress.map(p => `${new Date(p.date).toLocaleDateString()}: ${p.hoursStudied}h, ${p.tasksCompleted} tasks`).join(' | ')
                : 'No recent activity data available'}
            - MISSED SESSIONS (Prioritize for rescheduling): ${adaptiveData?.missedTasks?.length > 0
                ? adaptiveData.missedTasks.map(t => `${t.title} (${t.subject.name})`).join(', ')
                : 'None'}
            - STRUGGLED TOPICS (Needs reinforcement): ${adaptiveData?.struggledTasks?.length > 0
                ? adaptiveData.struggledTasks.map(t => `${t.title} (${t.subject.name})`).join(', ')
                : 'None'}
            - ACTIVE DEBT (Missed time to REPAY): ${activeDebt?.length > 0
                ? activeDebt.map(d => `${d.minutesOwed}m owed for ${d.subject.name} (Severity: ${d.severityScore}/10)`).join(', ')
                : 'None'}

            STRATEGY ADAPTATION (CRITICAL):
            Adapt based on ACTIVE EXAM MODE:
            - BOARD: Focus 60% on "Concept Review" (syllabus coverage) and 40% on "Subjective Writing". Prioritize cumulative topics. Use supportive, encouraging micro-copy.
            - COMPETITIVE: Focus 70% on "Speed Drills" and "High-Yield MCQs", 30% on "Concept Gaps". Weight topics by frequency. Schedule at least one "Mock Test" or "Time-Bound Drill". Use intense, target-oriented micro-copy.
            - PRACTICAL: Focus 80% on "Rehearsal" and "Demo Sessions". Prioritize execution sequence over memorization. Use rehearsal-focused descriptors.
            - GENERAL: Standard balanced approach.

            INTENSITY CURVE:
            - Check "Global Exam Dates" and "Deadlines".
            - If any exam/deadline is within 7 days: INCREASE session durations by 20% and use titles like "Final Push: [Topic]".
            - If within 14 days: Increase difficulty/priority of those subjects.
            - For COMPETITIVE, the last 48 hours before an exam should be 90% "Mock Tests" and "Formula Recall".

            TOPIC WEIGHTING:
            - Prioritize topics marked as "Struggled" or "Weak".
            - For COMPETITIVE, prioritize "High-Yield" topics (patterns of repeated questions).
            - For BOARD, prioritize "Syllabus Weightage" (broad coverage).

            REQUIREMENTS:
            1. Generate a JSON array of daily study tasks for the next 7 days.
            2. Each task must have: "title" (specific topic), "subjectName" (matching the list), "description" (what to focus on), "aiReasoning" (short justification), "duration" (minutes, max 120), "startTime" (string 24h format, e.g., "09:00"), "endTime" (string 24h format, e.g., "10:30"), "priority" (low, medium, high), "dayOffset" (0 to 6), and "isDebtRepayment" (boolean).
            3. **DAILY TIME BLOCKS**: Align tasks within the user's Preferred Time window (${user.preferences.preferredStudyTime}):
               - Morning: 06:00 to 12:00
               - Afternoon: 12:00 to 18:00
               - Evening: 18:00 to 23:00
            4. **LIMIT COMPLIANCE**: Sum of "duration" for any single "dayOffset" MUST NOT EXCEED ${user.preferences.studyHoursPerDay} hours (${user.preferences.studyHoursPerDay * 60} minutes).
            5. Prioritize weak subjects, missed sessions, and **Active Debt**.
            6. For "Active Debt", schedule "Recovery Session" tasks to pay back the time. SPREAD massive debt across multiple days to avoid burnout.
            7. For "Struggled Topics", add a "reinforcement" session with a description like "Review and clarify...".
            8. Use the EXAM MODE strategy to determine Titles and Descriptions.
            9. Ensure tasks are diverse and avoid burnout.

            OUTPUT FORMAT (Strict JSON Array):
            [
                { "title": "Topic Name", "subjectName": "Subject", "description": "Details...", "aiReasoning": "Because...", "duration": 60, "startTime": "09:00", "endTime": "10:00", "priority": "high", "dayOffset": 0, "isDebtRepayment": false }
            ]
        `;

        const modelNames = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.0-flash", "gemini-flash-latest"];
        let aiTasks = null;

        for (const modelName of modelNames) {
            try {
                console.log(`AI Planner: Trying model ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();

                const jsonMatch = text.match(/\[[\s\S]*\]/);
                if (jsonMatch) {
                    let cleanedJson = jsonMatch[0]
                        .replace(/\/\/.*$/gm, "")
                        .replace(/\/\*[\s\S]*?\*\//g, "")
                        .replace(/,\s*([\]}])/g, "$1");
                    aiTasks = JSON.parse(cleanedJson);
                    console.log(`AI Planner: Success with model ${modelName}`);
                    break;
                }
            } catch (err) {
                console.error(`AI Planner: Error with model ${modelName}:`, err.message);
                if (err.message.includes('fetch failed')) break;
            }
        }

        if (!aiTasks) return null;

        const startDate = new Date();
        startDate.setUTCHours(0, 0, 0, 0);

        return aiTasks.map(task => {
            const subject = subjects.find(s => s.name === task.subjectName) || subjects[0];
            const scheduledDate = new Date(startDate);
            scheduledDate.setUTCDate(startDate.getUTCDate() + (task.dayOffset || 0));

            return {
                user: user._id,
                subject: subject._id,
                title: task.title || `Study: ${subject.name}`,
                description: task.description || `Deep dive into ${task.title || subject.name}`,
                aiReasoning: task.aiReasoning || "Scheduled based on your exam profile and study goals.",
                scheduledDate,
                startTime: task.startTime,
                endTime: task.endTime,
                duration: Math.round(task.duration || 60),
                priority: ['low', 'medium', 'high'].includes(task.priority) ? task.priority : 'medium',
                status: 'pending'
            };
        });
    } catch (error) {
        console.error("GEMINI API ERROR:", error);
        return null; // Trigger fallback
    }
};

/**
 * Generates a study plan based on user preferences and subjects
 */
const generateAdaptivePlan = async (user, subjects, days = 7, recentProgress = [], adaptiveData = {}, activeDebt = []) => {
    // Try Gemini First
    if (process.env.GEMINI_API_KEY) {
        const geminiPlan = await generateGeminiPlan(user, subjects, days, recentProgress, adaptiveData, activeDebt);
        if (geminiPlan) return geminiPlan;
    }

    // Fallback Code (Original Logic)
    console.log('AI Planner: Using rule-based fallback logic');
    const preferences = user.preferences || {};
    const {
        studyHoursPerDay = 4,
        weakSubjects = [],
        strongSubjects = [],
        examDates = []
    } = preferences;

    const plan = [];
    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);

    const subjectWeights = subjects.map(subject => {
        let weight = (subject.priorityWeight || 1.0);

        // Add difficulty bonus (Scale 1-5 to 0.1-0.5 bonus)
        weight += (subject.difficultyLevel || 3) * 0.1;

        if (weakSubjects.includes(subject.name)) weight += 0.5;
        if (strongSubjects.includes(subject.name)) weight -= 0.2;

        const exam = (examDates || []).find(e => e.subject === subject.name) || subject.examDate;
        if (exam) {
            const eDate = exam.date || exam;
            const daysUntilExam = Math.ceil((new Date(eDate) - startDate) / (1000 * 60 * 60 * 24));
            if (daysUntilExam > 0 && daysUntilExam <= 14) weight += (15 - daysUntilExam) * 0.1;
        }

        // Deadline bonus
        if (subject.deadline) {
            const daysToDeadline = Math.ceil((new Date(subject.deadline) - startDate) / (1000 * 60 * 60 * 24));
            if (daysToDeadline > 0 && daysToDeadline <= 7) weight += (8 - daysToDeadline) * 0.2;
        }

        // Feature 4: Adaptive Data Bonus (Missed/Struggled)
        if (adaptiveData.missedTasks?.some(m => m.subject?._id.toString() === subject._id.toString())) {
            weight += 0.8; // High priority for missed subjects
        }
        if (adaptiveData.struggledTasks?.some(s => s.subject?._id.toString() === subject._id.toString())) {
            weight += 0.4; // Reinforcement for struggled subjects
        }

        // Exam Mode Specific Rule-Based Adjustments
        const activeMode = preferences.activeExamProfile;
        if (activeMode === 'COMPETITIVE') {
            weight += 0.3; // Generally higher intensity
            if (subject.difficultyLevel > 3) weight += 0.4; // Focus on harder topics/drills
        } else if (activeMode === 'BOARD') {
            if (weakSubjects.includes(subject.name)) weight += 0.6; // Heavy focus on weak areas for coverage
        }

        return { subject, weight };
    });

    const totalWeight = subjectWeights.reduce((sum, sw) => sum + sw.weight, 0);

    for (let i = 0; i < days; i++) {
        const currentDay = new Date(startDate);
        currentDay.setUTCDate(startDate.getUTCDate() + i);
        let remainingHours = studyHoursPerDay;
        const dailySubjects = [...subjectWeights].sort(() => Math.random() - 0.5);

        let currentMinutes = 0;
        const windowStarts = { morning: 6, afternoon: 12, evening: 18, flexible: 9 };
        const startHour = windowStarts[preferences.preferredStudyTime] || 9;

        for (const { subject, weight } of dailySubjects) {
            if (remainingHours <= 0) break;
            const targetHours = Math.min(2, (weight / totalWeight) * studyHoursPerDay);
            const duration = Math.round(Math.max(0.5, targetHours) * 60);

            const sH = Math.floor(startHour + currentMinutes / 60);
            const sM = currentMinutes % 60;
            const eH = Math.floor(startHour + (currentMinutes + duration) / 60);
            const eM = (currentMinutes + duration) % 60;

            const startTime = `${sH.toString().padStart(2, '0')}:${sM.toString().padStart(2, '0')}`;
            const endTime = `${eH.toString().padStart(2, '0')}:${eM.toString().padStart(2, '0')}`;

            plan.push({
                user: user._id,
                subject: subject._id,
                title: `Focus Study: ${subject.name}`,
                description: `Focus session on ${subject.name} based on your adaptive goals.`,
                aiReasoning: "Fallback logic used due to AI connection issues.",
                scheduledDate: currentDay,
                startTime,
                endTime,
                duration,
                priority: weight > 1.5 ? 'high' : (weight < 1.0 ? 'low' : 'medium'),
                status: 'pending'
            });
            remainingHours -= (duration / 60);
            currentMinutes += (duration + 15); // Add 15m break
        }
    }

    return plan;
};

module.exports = { generateAdaptivePlan };
