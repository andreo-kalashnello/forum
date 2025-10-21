import axiosInstance from './axios.config.js';

const commentsAPI = {
  // Получить комментарии поста
  getPostComments: async (postId, params = {}) => {
    const response = await axiosInstance.get(`/posts/${postId}/comments`, { params });
    return response.data;
  },

  // Создать комментарий к посту
  createComment: async (postId, commentData) => {
    const response = await axiosInstance.post(`/posts/${postId}/comments`, commentData);
    return response.data;
  },

  // Получить комментарий по ID
  getCommentById: async (commentId) => {
    const response = await axiosInstance.get(`/comments/${commentId}`);
    return response.data;
  },

  // Обновить комментарий
  updateComment: async (commentId, commentData) => {
    const response = await axiosInstance.put(`/comments/${commentId}`, commentData);
    return response.data;
  },

  // Удалить комментарий
  deleteComment: async (commentId) => {
    const response = await axiosInstance.delete(`/comments/${commentId}`);
    return response.data;
  },

  // Обновить статус комментария (админ)
  updateCommentStatus: async (commentId, status) => {
    const response = await axiosInstance.patch(`/comments/${commentId}/status`, { status });
    return response.data;
  },

  // Получить комментарии пользователя
  getUserComments: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/comments`, { params });
    return response.data;
  },

  // Получить статистику комментариев (админ)
  getCommentsStats: async () => {
    const response = await axiosInstance.get('/comments/stats');
    return response.data;
  },
};

export default commentsAPI;
