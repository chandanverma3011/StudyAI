import axios from 'axios';

const API_URL = 'http://localhost:5000/api/chat';

export const askAI = async (message, history = []) => {
    try {
        const token = localStorage.getItem('token');
        const config = {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        };

        const response = await axios.post(API_URL, { message, history }, config);
        return response.data.content;
    } catch (error) {
        console.error("AI Chat Error:", error);
        throw error.response?.data?.message || "Failed to get AI response.";
    }
};
