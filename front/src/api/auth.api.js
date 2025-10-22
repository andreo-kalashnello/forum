import axiosInstance from './axios.config.js';

const authAPI = {

  register: async (userData) => {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  },

  logout: async () => {
    const response = await axiosInstance.post('/auth/logout');
    localStorage.removeItem('accessToken');
    return response.data;
  },

  refresh: async () => {
    const response = await axiosInstance.post('/auth/refresh');
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  requestPasswordReset: async (email) => {
    const response = await axiosInstance.post('/auth/password-reset', { email });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await axiosInstance.post(`/auth/password-reset/${token}`, {
      newPassword: newPassword,
    });
    return response.data;
  },
};

export default authAPI;
