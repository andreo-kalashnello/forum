import axiosInstance from './axios.config.js';

const postsAPI = {
  getPosts: async (params = {}) => {
    const response = await axiosInstance.get('/posts', { params });
    return response.data;
  },

  getPostById: async (postId) => {
    const response = await axiosInstance.get(`/posts/${postId}`);
    return response.data;
  },

  createPost: async (postData) => {
    const response = await axiosInstance.post('/posts', postData);
    return response.data;
  },

  updatePost: async (postId, postData) => {
    const response = await axiosInstance.put(`/posts/${postId}`, postData);
    return response.data;
  },

  deletePost: async (postId) => {
    const response = await axiosInstance.delete(`/posts/${postId}`);
    return response.data;
  },

  getPostsByUser: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/posts/user/${userId}`, { params });
    return response.data;
  },

  searchPosts: async (query, params = {}) => {
    const response = await axiosInstance.get('/posts/search', {
      params: { q: query, ...params },
    });
    return response.data;
  },

  updatePostStatus: async (postId, status) => {
    const response = await axiosInstance.patch(`/posts/${postId}/status`, { status });
    return response.data;
  },

  getPostsStats: async () => {
    const response = await axiosInstance.get('/posts/stats');
    return response.data;
  },
};

export default postsAPI;
