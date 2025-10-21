import axiosInstance from './axios.config.js';

const categoriesAPI = {
  // Получить список категорий
  getCategories: async (params = {}) => {
    const response = await axiosInstance.get('/categories', { params });
    return response.data;
  },

  // Получить категорию по ID
  getCategoryById: async (categoryId) => {
    const response = await axiosInstance.get(`/categories/${categoryId}`);
    return response.data;
  },

  // Получить посты категории
  getCategoryPosts: async (categoryId, params = {}) => {
    const response = await axiosInstance.get(`/categories/${categoryId}/posts`, { params });
    return response.data;
  },

  // Создать категорию (админ)
  createCategory: async (categoryData) => {
    const response = await axiosInstance.post('/categories', categoryData);
    return response.data;
  },

  // Обновить категорию (админ)
  updateCategory: async (categoryId, categoryData) => {
    const response = await axiosInstance.put(`/categories/${categoryId}`, categoryData);
    return response.data;
  },

  // Удалить категорию (админ)
  deleteCategory: async (categoryId) => {
    const response = await axiosInstance.delete(`/categories/${categoryId}`);
    return response.data;
  },
};

export default categoriesAPI;
