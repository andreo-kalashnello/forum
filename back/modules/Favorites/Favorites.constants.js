/**
 * Константы модуля Favorites
 */

// Сообщения об ошибках и успехе
export const FAVORITES_MESSAGES = {
  // Успех
  FAVORITE_ADDED: "Post added to favorites successfully",
  FAVORITE_REMOVED: "Post removed from favorites successfully",
  FAVORITES_RETRIEVED: "Favorites retrieved successfully",
  FAVORITES_CLEARED: "All favorites cleared successfully",
  STATS_RETRIEVED: "Favorites statistics retrieved successfully",

  // Ошибки валидации
  INVALID_POST_ID: "Invalid post ID format",
  INVALID_USER_ID: "Invalid user ID format",
  POST_NOT_FOUND: "Post not found or not accessible",
  USER_NOT_FOUND: "User not found",

  // Ошибки доступа
  ACCESS_DENIED: "Access denied: insufficient permissions",
  CANNOT_FAVORITE_OWN_POST: "Cannot add your own post to favorites",
  CANNOT_FAVORITE_INACTIVE_POST:
    "Cannot add inactive or blocked post to favorites",

  // Системные ошибки
  DATABASE_ERROR: "Database operation failed",
  FAVORITE_OPERATION_FAILED: "Favorite operation failed",

  // Не найдено
  FAVORITE_NOT_FOUND: "Favorite not found",
  NO_FAVORITES_FOUND: "No favorites found for this user",
};

// Константы пагинации
export const FAVORITES_PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
};

// Доступные поля для сортировки
export const FAVORITES_SORTABLE_FIELDS = [
  "createdAt",
  "postTitle",
  "postCreatedAt",
];

// Типы сортировки
export const FAVORITES_SORT_ORDERS = ["ASC", "DESC"];

// Фильтры для избранного
export const FAVORITES_FILTERS = {
  POST_STATUS: ["active", "inactive", "blocked"],
  DATE_RANGES: ["today", "week", "month", "year", "all"],
};

// Валидационные правила
export const FAVORITES_VALIDATION = {
  POST_ID: {
    required: true,
    type: "uuid",
    message: "Post ID must be a valid UUID",
  },
  USER_ID: {
    required: true,
    type: "uuid",
    message: "User ID must be a valid UUID",
  },
  PAGE: {
    min: 1,
    max: 10000,
    default: FAVORITES_PAGINATION.DEFAULT_PAGE,
  },
  LIMIT: {
    min: FAVORITES_PAGINATION.MIN_LIMIT,
    max: FAVORITES_PAGINATION.MAX_LIMIT,
    default: FAVORITES_PAGINATION.DEFAULT_LIMIT,
  },
};

// Роли пользователей (импорт из Auth модуля)
export { AUTH_ROLES } from "../Auth/Auth.constants.js";
