import axiosInstance from './axios.config.js';

const categoriesAPI = {
  getCategories: async (params = {}) => {
    const response = await axiosInstance.get('/categories', { params });
    return response.data;
  },

  getCategoryById: async (categoryId) => {
    const response = await axiosInstance.get(`/categories/${categoryId}`);
    return response.data;
  },

  getCategoryPosts: async (categoryId, params = {}) => {
    const response = await axiosInstance.get(`/categories/${categoryId}/posts`, { params });
    return response.data;
  },

  createCategory: async (categoryData) => {
    const response = await axiosInstance.post('/categories', categoryData);
    return response.data;
  },

  updateCategory: async (categoryId, categoryData) => {
    const response = await axiosInstance.put(`/categories/${categoryId}`, categoryData);
    return response.data;
  },

  deleteCategory: async (categoryId) => {
    const response = await axiosInstance.delete(`/categories/${categoryId}`);
    return response.data;
  },
};

export default categoriesAPI;
