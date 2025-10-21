// Constants для Likes модуля
import { AUTH_ROLES } from '../Auth/Auth.constants.js';

// Типы лайков
export const LIKE_TYPE = {
  LIKE: 'like',
  DISLIKE: 'dislike'
};

// Типы сущностей, которые можно лайкать
export const ENTITY_TYPE = {
  POST: 'post',
  COMMENT: 'comment'
};

// Валидационные правила
export const LIKE_VALIDATION = {
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
  }
};

// Сообщения для пользователей
export const LIKES_MESSAGES = {
  // Успешные операции
  LIKE_ADDED: 'Like added successfully',
  LIKE_REMOVED: 'Like removed successfully',
  LIKE_UPDATED: 'Like updated successfully',
  LIKES_RETRIEVED: 'Likes retrieved successfully',
  LIKE_RETRIEVED: 'Like retrieved successfully',
  STATS_RETRIEVED: 'Likes statistics retrieved successfully',

  // Ошибки валидации
  INVALID_LIKE_ID: 'Invalid like ID format',
  INVALID_POST_ID: 'Invalid post ID format',
  INVALID_COMMENT_ID: 'Invalid comment ID format',
  INVALID_USER_ID: 'Invalid user ID format',
  INVALID_ENTITY_TYPE: 'Invalid entity type. Must be "post" or "comment"',
  INVALID_LIKE_TYPE: 'Invalid like type. Must be "like" or "dislike"',
  INVALID_PAGE: 'Page must be a positive number',
  INVALID_LIMIT: 'Limit must be between 1 and 100',

  // Ошибки доступа
  LIKE_NOT_FOUND: 'Like not found',
  POST_NOT_FOUND: 'Post not found or not accessible',
  COMMENT_NOT_FOUND: 'Comment not found or not accessible',
  ACCESS_DENIED: 'Access denied',
  AUTHOR_ONLY: 'Only like author can perform this action',
  ADMIN_OR_AUTHOR_ONLY: 'Only like author or admin can perform this action',
  ADMIN_ONLY: 'Only administrators can perform this action',
  AUTH_REQUIRED: 'Authentication required',
  CANNOT_LIKE_OWN_CONTENT: 'Cannot like your own posts or comments',
  INACTIVE_POST: 'Cannot like inactive or blocked posts',
  INACTIVE_COMMENT: 'Cannot like blocked comments',

  // Ошибки операций
  LIKE_CREATION_FAILED: 'Failed to add like',
  LIKE_UPDATE_FAILED: 'Failed to update like',
  LIKE_DELETE_FAILED: 'Failed to remove like',
  STATS_FETCH_FAILED: 'Failed to fetch likes statistics',
  RATING_UPDATE_FAILED: 'Failed to update user rating'
};

// Поля для сортировки
export const SORTABLE_LIKE_FIELDS = [
  'createdAt',
  'type',
  'entityType'
];

// Значения по умолчанию для пагинации
export const PAGINATION_DEFAULTS = {
  PAGE: LIKE_VALIDATION.PAGINATION.DEFAULT_PAGE,
  LIMIT: LIKE_VALIDATION.PAGINATION.DEFAULT_LIMIT,
  SORT_BY: 'createdAt',
  SORT_ORDER: 'DESC' // Новые лайки сначала
};

// Экспорт ролей пользователей для использования в сервисе
export { AUTH_ROLES as USER_ROLES };
