const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api';
const IS_PRODUCTION = import.meta.env.VITE_APP_ENV === 'production';

// Enforce HTTPS in production
if (IS_PRODUCTION && !API_BASE_URL.startsWith('https://')) {
  console.error('Production API must use HTTPS');
}

const apiCall = async (endpoint, options = {}, customToken = null) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const token = customToken || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection.');
    }
    throw error;
  }
};

export const authAPI = {
  signup: (userData) => apiCall('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  login: (credentials) => apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),

  forgotPassword: (email) => apiCall('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  }),

  resetPassword: (token, newPassword) => apiCall('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  }),
};

export const progressAPI = {
  save: (data, token) => apiCall('/progress/save', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token),
  getHistory: (token) => apiCall('/progress/history', { method: 'GET' }, token),
  getStats: (token) => apiCall('/progress/stats', { method: 'GET' }, token)
};

export const trophyAPI = {
  award: (data, token) => apiCall('/trophies/award', {
    method: 'POST',
    body: JSON.stringify(data)
  }, token),
  getEarned: (token) => apiCall('/trophies/earned', { method: 'GET' }, token)
};

export const userAPI = {
  deleteAccount: (token) => apiCall('/user/delete-account', {
    method: 'DELETE'
  }, token)
};