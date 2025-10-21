import axiosInstance from './axios.config.js';

const usersAPI = {
  // Получить список пользователей (с пагинацией, фильтрами)
  getUsers: async (params = {}) => {
    const response = await axiosInstance.get('/users', { params });
    return response.data;
  },

  // Получить пользователя по ID (публичный доступ)
  getUserById: async (userId) => {
    const response = await axiosInstance.get(`/users/${userId}`, {
      skipAuth: true, // Не требует авторизации
    });
    return response.data;
  },

  // Обновить профиль пользователя
  updateUser: async (userId, userData) => {
    const response = await axiosInstance.patch(`/users/${userId}`, userData);
    return response.data;
  },

  // Загрузить аватар
  uploadAvatar: async (userId, formData) => {
    const response = await axiosInstance.post(`/users/${userId}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Получить посты пользователя (публичный доступ)
  getUserPosts: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/posts`, { 
      params,
      skipAuth: true, // Не требует авторизации
    });
    return response.data;
  },

  // Получить комментарии пользователя
  getUserComments: async (userId, params = {}) => {
    const response = await axiosInstance.get(`/users/${userId}/comments`, { params });
    return response.data;
  },

  // Получить статистику пользователей (админ)
  getUsersStats: async () => {
    const response = await axiosInstance.get('/users/stats');
    return response.data;
  },

  // Блокировать/разблокировать пользователя (админ)
  toggleUserBlock: async (userId) => {
    const response = await axiosInstance.patch(`/users/${userId}/block`);
    return response.data;
  },

  // Изменить роль пользователя (админ)
  updateUserRole: async (userId, role) => {
    const response = await axiosInstance.patch(`/users/${userId}/role`, { role });
    return response.data;
  },

  // Удалить пользователя (админ)
  deleteUser: async (userId) => {
    const response = await axiosInstance.delete(`/users/${userId}`);
    return response.data;
  },
};

export default usersAPI;
