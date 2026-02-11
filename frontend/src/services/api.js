import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

export const chatAPI = {
    sendMessage: async (message) => {
        const response = await api.post('/chat', { message });
        return response.data;
    },

    resetChat: async () => {
        const response = await api.post('/chat/reset');
        return response.data;
    }
};

export const authAPI = {
    triggerOTP: async (phoneNumber, dob) => {
        const response = await api.post('/trigger-otp', { phoneNumber, dob });
        return response.data;
    },

    verifyOTP: async (otp) => {
        const response = await api.post('/verify-otp', { otp });
        return response.data;
    },

    resetAuth: async () => {
        const response = await api.post('/reset-auth');
        return response.data;
    }
};

export const loansAPI = {
    getLoanAccounts: async (phoneNumber) => {
        const response = await api.get(`/loan-accounts?phoneNumber=${phoneNumber}`);
        return response.data;
    },

    getLoanDetails: async (accountId) => {
        const response = await api.get(`/loan-details?accountId=${accountId}`);
        return response.data;
    }
};

export const csatAPI = {
    submitRating: async (rating) => {
        const response = await api.post('/csat/rating', { rating });
        return response.data;
    },

    submitFeedback: async (feedback) => {
        const response = await api.post('/csat/feedback', { feedback });
        return response.data;
    },

    getAnalytics: async () => {
        const response = await api.get('/csat/analytics');
        return response.data;
    }
};

export default api;
