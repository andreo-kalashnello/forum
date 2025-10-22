import axiosInstance from './axios.config.js';

const likesAPI = {
  likePost: async (postId, type = 'like') => {
    const response = await axiosInstance.post(`/posts/${postId}/like`, { type });
    return response.data;
  },

  likeComment: async (commentId, type = 'like') => {
    const response = await axiosInstance.post(`/comments/${commentId}/like`, { type });
    return response.data;
  },

  getPostLikes: async (postId, params = {}) => {
    const response = await axiosInstance.get(`/posts/${postId}/likes`, { params });
    return response.data;
  },

  getCommentLikes: async (commentId, params = {}) => {
    const response = await axiosInstance.get(`/comments/${commentId}/likes`, { params });
    return response.data;
  },

  getUserLikes: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/likes`, { params });
    return response.data;
  },

  getMyLikes: async (params = {}) => {
    const response = await axiosInstance.get('/users/me/likes', { params });
    return response.data;
  },

  getLikesStats: async () => {
    const response = await axiosInstance.get('/likes/stats');
    return response.data;
  },
};

export default likesAPI;
