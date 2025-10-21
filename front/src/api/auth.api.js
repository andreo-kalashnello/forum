import axiosInstance from './axios.config.js';

const authAPI = {
  // Регистрация
  register: async (userData) => {
    const response = await axiosInstance.post('/auth/register', userData);
    return response.data;
  },

  // Вход
  login: async (credentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  },

  // Выход
  logout: async () => {
    const response = await axiosInstance.post('/auth/logout');
    localStorage.removeItem('accessToken');
    return response.data;
  },

  // Обновление токена
  refresh: async () => {
    const response = await axiosInstance.post('/auth/refresh');
    if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
    }
    return response.data;
  },

  // Получить текущего пользователя
  getCurrentUser: async () => {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  // Запрос на сброс пароля
  requestPasswordReset: async (email) => {
    const response = await axiosInstance.post('/auth/password-reset', { email });
    return response.data;
  },

  // Подтверждение сброса пароля
  confirmPasswordReset: async (token, newPassword) => {
    const response = await axiosInstance.post(`/auth/password-reset/${token}`, {
      password: newPassword,
    });
    return response.data;
  },
};

export default authAPI;
