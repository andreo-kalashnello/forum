import axiosInstance from './axios.config.js';

const favoritesAPI = {
  // Toggle избранное (добавить/убрать)
  toggleFavorite: async (postId) => {
    console.log('📡 API: Toggling favorite for postId:', postId);
    const response = await axiosInstance.post(`/posts/${postId}/favorite`);
    console.log('📡 API: Toggle response:', response.data);
    return response.data;
  },

  // Получить статус избранного для поста
  getFavoriteStatus: async (postId) => {
    const response = await axiosInstance.get(`/posts/${postId}/favorite-status`);
    return response.data;
  },

  // Получить кто добавил пост в избранное
  getPostFavorites: async (postId, params = {}) => {
    const response = await axiosInstance.get(`/posts/${postId}/favorites`, { params });
    return response.data;
  },

  // Получить мои избранные посты
  getMyFavorites: async (params = {}) => {
    console.log('📡 API: Requesting favorites from /users/me/favorites');
    const response = await axiosInstance.get('/users/me/favorites', { params });
    console.log('📡 API: Raw response:', response);
    console.log('📡 API: Response data:', response.data);
    return response.data;
  },

  // Очистить мое избранное
  clearMyFavorites: async () => {
    const response = await axiosInstance.delete('/users/me/favorites');
    return response.data;
  },

  // Получить избранные посты пользователя
  getUserFavorites: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/favorites`, { params });
    return response.data;
  },

  // Очистить избранное пользователя (админ)
  clearUserFavorites: async (userId) => {
    const response = await axiosInstance.delete(`/users/${userId}/favorites`);
    return response.data;
  },

  // Получить статистику избранного (админ)
  getFavoritesStats: async () => {
    const response = await axiosInstance.get('/favorites/stats');
    return response.data;
  },
};

export default favoritesAPI;
