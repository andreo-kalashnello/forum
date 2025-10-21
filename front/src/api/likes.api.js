import axiosInstance from './axios.config.js';

const likesAPI = {
  // Лайк/дизлайк поста
  likePost: async (postId, type = 'like') => {
    const response = await axiosInstance.post(`/posts/${postId}/like`, { type });
    return response.data;
  },

  // Лайк/дизлайк комментария
  likeComment: async (commentId, type = 'like') => {
    const response = await axiosInstance.post(`/comments/${commentId}/like`, { type });
    return response.data;
  },

  // Получить лайки поста
  getPostLikes: async (postId, params = {}) => {
    const response = await axiosInstance.get(`/posts/${postId}/likes`, { params });
    return response.data;
  },

  // Получить лайки комментария
  getCommentLikes: async (commentId, params = {}) => {
    const response = await axiosInstance.get(`/comments/${commentId}/likes`, { params });
    return response.data;
  },

  // Получить лайки пользователя
  getUserLikes: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/likes`, { params });
    return response.data;
  },

  // Получить мои лайки
  getMyLikes: async (params = {}) => {
    const response = await axiosInstance.get('/users/me/likes', { params });
    return response.data;
  },

  // Получить статистику лайков (админ)
  getLikesStats: async () => {
    const response = await axiosInstance.get('/likes/stats');
    return response.data;
  },
};

export default likesAPI;
