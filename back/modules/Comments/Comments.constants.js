// Constants для Comments модуля
import { AUTH_ROLES } from "../Auth/Auth.constants.js";

// Статусы комментариев
export const COMMENT_STATUS = {
  ACTIVE: "active",
  BLOCKED: "blocked",
};

// Валидационные правила
export const COMMENT_VALIDATION = {
  CONTENT: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 2000,
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
};

// Сообщения для пользователей
export const COMMENTS_MESSAGES = {
  // Успешные операции
  COMMENT_CREATED: "Comment created successfully",
  COMMENT_UPDATED: "Comment updated successfully",
  COMMENT_DELETED: "Comment deleted successfully",
  COMMENT_STATUS_UPDATED: "Comment status updated successfully",
  COMMENTS_RETRIEVED: "Comments retrieved successfully",
  COMMENT_RETRIEVED: "Comment retrieved successfully",
  STATS_RETRIEVED: "Comments statistics retrieved successfully",

  // Ошибки валидации
  INVALID_COMMENT_ID: "Invalid comment ID format",
  INVALID_POST_ID: "Invalid post ID format",
  INVALID_USER_ID: "Invalid user ID format",
  CONTENT_REQUIRED: "Comment content is required",
  CONTENT_TOO_SHORT: `Comment content must be at least ${COMMENT_VALIDATION.CONTENT.MIN_LENGTH} characters`,
  CONTENT_TOO_LONG: `Comment content must not exceed ${COMMENT_VALIDATION.CONTENT.MAX_LENGTH} characters`,
  INVALID_STATUS: "Invalid comment status",
  INVALID_PAGE: "Page must be a positive number",
  INVALID_LIMIT: "Limit must be between 1 and 100",

  // Ошибки доступа
  COMMENT_NOT_FOUND: "Comment not found",
  POST_NOT_FOUND: "Post not found or not accessible",
  ACCESS_DENIED: "Access denied",
  AUTHOR_ONLY: "Only comment author can perform this action",
  ADMIN_OR_AUTHOR_ONLY: "Only comment author or admin can perform this action",
  ADMIN_ONLY: "Only administrators can perform this action",
  AUTH_REQUIRED: "Authentication required",
  INACTIVE_POST: "Cannot comment on inactive or blocked posts",

  // Ошибки операций
  COMMENT_CREATION_FAILED: "Failed to create comment",
  COMMENT_UPDATE_FAILED: "Failed to update comment",
  COMMENT_DELETE_FAILED: "Failed to delete comment",
  STATS_FETCH_FAILED: "Failed to fetch comments statistics",
};

// Поля для сортировки
export const SORTABLE_COMMENT_FIELDS = [
  "createdAt",
  "updatedAt",
  "likesCount",
  "status",
];

// Значения по умолчанию для пагинации
export const PAGINATION_DEFAULTS = {
  PAGE: COMMENT_VALIDATION.PAGINATION.DEFAULT_PAGE,
  LIMIT: COMMENT_VALIDATION.PAGINATION.DEFAULT_LIMIT,
  SORT_BY: "createdAt",
  SORT_ORDER: "ASC", // Комментарии обычно показывают от старых к новым
};

// Экспорт ролей пользователей для использования в сервисе
export { AUTH_ROLES as USER_ROLES };
