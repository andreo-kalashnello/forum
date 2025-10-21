import axios from "axios";

// Базовый URL API
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Создаем экземпляр axios
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Для отправки cookies (refresh token)
});

// Request interceptor - добавляем токен к каждому запросу
axiosInstance.interceptors.request.use(
  (config) => {
    // Не добавляем токен если запрос помечен как skipAuth
    if (!config.skipAuth) {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - обработка ошибок и автообновление токена
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // НЕ пытаемся обновить токен для auth endpoints (login, register, refresh)
    const isAuthEndpoint =
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/register") ||
      originalRequest.url?.includes("/auth/refresh") ||
      originalRequest.url?.includes("/auth/password-reset");

    // НЕ обрабатываем 401 для публичных роутов (profile, posts by ID)
    const isPublicRoute =
      originalRequest.url?.match(/\/users\/[a-f0-9-]+$/) ||
      originalRequest.url?.match(/\/users\/[a-f0-9-]+\/posts/);

    // Если 401 ошибка и это не повторный запрос и это НЕ auth endpoint и НЕ публичный роут
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint &&
      !isPublicRoute
    ) {
      originalRequest._retry = true;

      try {
        // Пытаемся обновить токен
        const response = await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { accessToken } = response.data;
        localStorage.setItem("accessToken", accessToken);

        // Повторяем оригинальный запрос с новым токеном
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Если refresh токен истек - разлогиниваем
        localStorage.removeItem("accessToken");
        // Только если мы НЕ на странице логина
        if (
          !window.location.pathname.includes("/login") &&
          !window.location.pathname.includes("/register")
        ) {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    // Для публичных роутов - игнорируем 401 ошибку (невалидный токен не критичен)
    if (isPublicRoute && error.response?.status === 401) {
      // Просто возвращаем ошибку без редиректа
      return Promise.reject(error);
    }

    // Для auth endpoints - просто возвращаем ошибку без обработки
    return Promise.reject(error);
  }
);

export default axiosInstance;
