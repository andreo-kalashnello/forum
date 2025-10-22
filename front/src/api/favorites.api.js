import axiosInstance from './axios.config.js';

const favoritesAPI = {

  toggleFavorite: async (postId) => {
    console.log('📡 API: Toggling favorite for postId:', postId);
    const response = await axiosInstance.post(`/posts/${postId}/favorite`);
    console.log('📡 API: Toggle response:', response.data);
    return response.data;
  },

  getFavoriteStatus: async (postId) => {
    const response = await axiosInstance.get(`/posts/${postId}/favorite-status`);
    return response.data;
  },

  getPostFavorites: async (postId, params = {}) => {
    const response = await axiosInstance.get(`/posts/${postId}/favorites`, { params });
    return response.data;
  },

  getMyFavorites: async (params = {}) => {
    console.log('📡 API: Requesting favorites from /users/me/favorites');
    const response = await axiosInstance.get('/users/me/favorites', { params });
    console.log('📡 API: Raw response:', response);
    console.log('📡 API: Response data:', response.data);
    return response.data;
  },

  clearMyFavorites: async () => {
    const response = await axiosInstance.delete('/users/me/favorites');
    return response.data;
  },

  getUserFavorites: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/favorites`, { params });
    return response.data;
  },

  clearUserFavorites: async (userId) => {
    const response = await axiosInstance.delete(`/users/${userId}/favorites`);
    return response.data;
  },

  getFavoritesStats: async () => {
    const response = await axiosInstance.get('/favorites/stats');
    return response.data;
  },
};

export default favoritesAPI;
