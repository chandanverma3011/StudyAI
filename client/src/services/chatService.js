import axios from 'axios';
import { getToken } from './authService';

const API_URL = 'http://localhost:5000/api/chat';

const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${getToken()}` }
});

export const sendMessage = async (message, history) => {
    const response = await axios.post(API_URL, { message, history }, getAuthHeader());
    return response.data;
};

export default { sendMessage };
