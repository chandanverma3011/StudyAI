import axios from 'axios';
import { getToken } from './authService';

const API_URL = 'http://localhost:5000/api/users';

const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${getToken()}` }
});

export const getProfile = async () => {
    const response = await axios.get(`${API_URL}/profile`, getAuthHeader());
    return response.data;
};

export const updateProfile = async (profileData) => {
    const response = await axios.put(`${API_URL}/profile`, profileData, getAuthHeader());
    return response.data;
};

export default { getProfile, updateProfile };
