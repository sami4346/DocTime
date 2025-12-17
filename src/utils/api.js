const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
    doctors: `${API_BASE_URL}/doctors`,
    users: `${API_BASE_URL}/users`,
};

export const handleApiError = async (response) => {
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('API endpoint not found. Is the server running?');
        }
        try {
            const data = await response.json();
            throw new Error(data.error || 'Server error');
        } catch (e) {
            if (e.name === 'SyntaxError') {
                throw new Error('Unable to connect to server. Please check if the server is running.');
            }
            throw e;
        }
    }
    return response;
};