import axiosInstance from './axios.config.js';

const commentsAPI = {

  getPostComments: async (postId, params = {}) => {
    const response = await axiosInstance.get(`/posts/${postId}/comments`, { params });
    return response.data;
  },

  createComment: async (postId, commentData) => {
    const response = await axiosInstance.post(`/posts/${postId}/comments`, commentData);
    return response.data;
  },

  getCommentById: async (commentId) => {
    const response = await axiosInstance.get(`/comments/${commentId}`);
    return response.data;
  },

  updateComment: async (commentId, commentData) => {
    const response = await axiosInstance.put(`/comments/${commentId}`, commentData);
    return response.data;
  },

  deleteComment: async (commentId) => {
    const response = await axiosInstance.delete(`/comments/${commentId}`);
    return response.data;
  },

  updateCommentStatus: async (commentId, status) => {
    const response = await axiosInstance.patch(`/comments/${commentId}/status`, { status });
    return response.data;
  },

  getUserComments: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/comments`, { params });
    return response.data;
  },

  getCommentsStats: async () => {
    const response = await axiosInstance.get('/comments/stats');
    return response.data;
  },
};

export default commentsAPI;
