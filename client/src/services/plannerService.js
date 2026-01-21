import axios from 'axios';
import { getToken } from './authService';

const API_URL = 'http://localhost:5000/api/plans';

const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${getToken()}` }
});

// Get all study plans
export const getPlans = async () => {
    const response = await axios.get(API_URL, getAuthHeader());
    return response.data;
};

// Create study plan
export const createPlan = async (planData) => {
    const response = await axios.post(API_URL, planData, getAuthHeader());
    return response.data;
};

// Update study plan
export const updatePlan = async (id, planData) => {
    const response = await axios.put(`${API_URL}/${id}`, planData, getAuthHeader());
    return response.data;
};

// Mark plan as complete with optional feedback
export const completePlan = async (id, feedback = {}) => {
    const response = await axios.post(`${API_URL}/${id}/complete`, feedback, getAuthHeader());
    return response.data;
};

// Get progress stats
export const getStats = async () => {
    const response = await axios.get('http://localhost:5000/api/progress/stats', getAuthHeader());
    return response.data;
};

// Get weekly activity
export const getWeeklyActivity = async () => {
    const response = await axios.get('http://localhost:5000/api/progress/weekly', getAuthHeader());
    return response.data;
};

// Generate AI Study Plan
export const generatePlan = async () => {
    const response = await axios.post(`${API_URL}/generate`, {}, getAuthHeader());
    return response.data;
};

export default { getPlans, createPlan, updatePlan, completePlan, getStats, getWeeklyActivity, generatePlan };
