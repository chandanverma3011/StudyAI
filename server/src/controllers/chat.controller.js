const { GoogleGenerativeAI } = require('@google/generative-ai');
const Subject = require('../models/Subject.model');

// @desc    Send message to AI Assistant
// @route   POST /api/chat
// @access  Private
const sendMessage = async (req, res) => {
    try {
        const { message, history } = req.body;
        const apiKey = (process.env.GEMINI_API_KEY || '').trim();

        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            console.error('MISSING OR PLACEHOLDER GEMINI_API_KEY');
            return res.status(500).json({ message: 'Gemini API Key is missing. Please add it to your server/.env file.' });
        }

        console.log('Attempting AI Chat with key (first 4):', apiKey.substring(0, 4));

        const subjects = await Subject.find({ user: req.user._id });
        const { preferences } = req.user;

        const genAI = new GoogleGenerativeAI(apiKey);

        // Try multiple model versions for robustness
        const modelNames = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-flash-latest", "gemini-pro-latest"];
        let lastError = null;
        let successfulResponse = null;

        for (const modelName of modelNames) {
            try {
                console.log(`Trying model: ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });

                const systemPrompt = `
                    You are "StudyAI Assistant", a premium AI study companion for students. 
                    Your goal is to help them manage their time, explain complex topics, and keep them motivated.
                    
                    USER CONTEXT:
                    - Goal: ${preferences.studyGoals || 'General improvement'}
                    - Subjects: ${subjects.map(s => `
                        ${s.name} (Difficulty: ${s.difficultyLevel}/5, Priority: ${s.priorityWeight}, 
                        Deadline: ${s.deadline ? new Date(s.deadline).toLocaleDateString() : 'N/A'}, 
                        Exam: ${s.examDate ? new Date(s.examDate).toLocaleDateString() : 'N/A'},
                        Topics: ${s.topics?.map(t => t.name).join(', ') || 'N/A'})
                    `).join(' | ')}
                    - Weak Areas: ${preferences.weakSubjects?.join(', ') || 'None'}
                    - Strong Areas: ${preferences.strongSubjects?.join(', ') || 'None'}
                    
                    GUIDELINES:
                    1. Be encouraging and supportive.
                    2. Use the detailed subject data to provide specific advice (e.g., if a deadline is near).
                    3. Keep explanations concise but clear.
                    4. Reference the user's specific topics when helping with study questions.
                `;

                const chat = model.startChat({
                    history: [
                        { role: "user", parts: [{ text: systemPrompt }] },
                        { role: "model", parts: [{ text: "Understood. I am ready to help as StudyAI Assistant." }] },
                        ...history.map(msg => ({
                            role: msg.role === 'user' ? 'user' : 'model',
                            parts: [{ text: msg.content }]
                        }))
                    ]
                });

                const result = await chat.sendMessage(message);
                const response = await result.response;
                successfulResponse = response.text();

                if (successfulResponse) {
                    console.log(`Success with model: ${modelName}`);
                    break;
                }
            } catch (err) {
                console.error(`Error with model ${modelName}:`, err.message);
                lastError = err;
                // If it's a network error (fetch failed), don't bother trying other models
                if (err.message.includes('fetch failed') || err.message.includes('ENOTFOUND')) {
                    break;
                }
            }
        }

        if (successfulResponse) {
            return res.json({ content: successfulResponse });
        } else {
            throw lastError || new Error("All AI models failed to respond.");
        }

    } catch (error) {
        console.error('--- GEMINI CHAT ERROR DETAILS ---');
        console.error('Message:', error.message);

        let statusCode = 500;
        let clientMsg = error.message;

        // Detect quota or auth errors from SDK
        if (error.message?.includes('429') || error.status === 429) {
            statusCode = 429;
            clientMsg = "AI Quota Exceeded. Please try again in a few minutes.";
        } else if (error.message?.includes('401') || error.message?.includes('403')) {
            statusCode = 403;
            clientMsg = "Invalid API Key or Unauthorized.";
        }

        if (error.message?.includes('fetch failed')) {
            clientMsg = "Network connection failed. Please check your internet connection.";
        }

        res.status(statusCode).json({ message: clientMsg, originalError: error.message });
    }
};

module.exports = { sendMessage };
