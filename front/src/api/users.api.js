import axiosInstance from './axios.config.js';

const usersAPI = {
  getUsers: async (params = {}) => {
    const response = await axiosInstance.get('/users', { params });
    return response.data;
  },

  getUserById: async (userId) => {
    const response = await axiosInstance.get(`/users/${userId}`, {
      skipAuth: true, 
    });
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await axiosInstance.patch(`/users/${userId}`, userData);
    return response.data;
  },

  changePassword: async (userId, currentPassword, newPassword) => {
    const response = await axiosInstance.patch(`/users/${userId}/password`, {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  uploadAvatar: async (userId, formData) => {
    const response = await axiosInstance.post(`/users/${userId}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getUserPosts: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/posts`, { 
      params,
      skipAuth: true,
    });
    return response.data;
  },

  getUserComments: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/comments`, { params });
    return response.data;
  },

  getUsersStats: async () => {
    const response = await axiosInstance.get('/users/stats');
    return response.data;
  },

  toggleUserBlock: async (userId) => {
    const response = await axiosInstance.patch(`/users/${userId}/block`);
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const response = await axiosInstance.patch(`/users/${userId}/role`, { role });
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await axiosInstance.delete(`/users/${userId}`);
    return response.data;
  },
};

export default usersAPI;
