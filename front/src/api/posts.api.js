import axiosInstance from './axios.config.js';

const postsAPI = {
  // Получить список постов (с пагинацией, фильтрами, сортировкой)
  getPosts: async (params = {}) => {
    const response = await axiosInstance.get('/posts', { params });
    return response.data;
  },

  // Получить пост по ID
  getPostById: async (postId) => {
    const response = await axiosInstance.get(`/posts/${postId}`);
    return response.data;
  },

  // Создать новый пост
  createPost: async (postData) => {
    const response = await axiosInstance.post('/posts', postData);
    return response.data;
  },

  // Обновить пост
  updatePost: async (postId, postData) => {
    const response = await axiosInstance.put(`/posts/${postId}`, postData);
    return response.data;
  },

  // Удалить пост
  deletePost: async (postId) => {
    const response = await axiosInstance.delete(`/posts/${postId}`);
    return response.data;
  },

  // Получить посты пользователя
  getPostsByUser: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/posts/user/${userId}`, { params });
    return response.data;
  },

  // Поиск постов
  searchPosts: async (query, params = {}) => {
    const response = await axiosInstance.get('/posts/search', {
      params: { q: query, ...params },
    });
    return response.data;
  },

  // Обновить статус поста (админ)
  updatePostStatus: async (postId, status) => {
    const response = await axiosInstance.patch(`/posts/${postId}/status`, { status });
    return response.data;
  },

  // Получить статистику постов (админ)
  getPostsStats: async () => {
    const response = await axiosInstance.get('/posts/stats');
    return response.data;
  },
};

export default postsAPI;
