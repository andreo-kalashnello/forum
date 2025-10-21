// Константы для Posts модуля
export const POSTS_MESSAGES = {
  // Успешные операции
  POST_CREATED: 'Post created successfully',
  POST_UPDATED: 'Post updated successfully',
  POST_DELETED: 'Post deleted successfully',
  POST_STATUS_UPDATED: 'Post status updated successfully',
  POST_RETRIEVED: 'Post retrieved successfully',
  POSTS_LIST_RETRIEVED: 'Posts list retrieved successfully',
  POST_IMAGES_UPLOADED: 'Post images uploaded successfully',

  // Ошибки валидации
  INVALID_POST_ID: 'Invalid post ID format',
  INVALID_TITLE: 'Title must be between 5 and 200 characters',
  INVALID_CONTENT: 'Content must be at least 10 characters long',
  INVALID_STATUS: 'Invalid post status. Must be active, inactive, or blocked',
  INVALID_CATEGORY_IDS: 'Invalid category IDs provided',

  // Ошибки доступа
  POST_NOT_FOUND: 'Post not found',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
  CANNOT_EDIT_POST: 'You can only edit your own posts',
  CANNOT_DELETE_POST: 'You can only delete your own posts',
  POST_BLOCKED: 'This post has been blocked',
  POST_INACTIVE: 'This post is inactive',

  // Ошибки бизнес-логики
  POST_ALREADY_EXISTS: 'A post with similar content already exists',
  TOO_MANY_IMAGES: 'Maximum 5 images allowed per post',
  INVALID_IMAGE_FORMAT: 'Only image files are allowed (jpeg, jpg, png, gif, webp)',
  IMAGE_TOO_LARGE: 'Image size must be less than 10MB',

  // Админские операции
  ADMIN_ONLY: 'This action requires administrator privileges',
  STATUS_CHANGED: 'Post status has been changed',
  POST_BLOCKED_BY_ADMIN: 'Post has been blocked by administrator',
  POST_ACTIVATED_BY_ADMIN: 'Post has been activated by administrator'
};

// Статусы постов
export const POST_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive', 
  BLOCKED: 'blocked'
};

// Роли пользователей (импорт из Auth)
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

// Валидация постов
export const POST_VALIDATION = {
  TITLE: {
    MIN_LENGTH: 5,
    MAX_LENGTH: 200
  },
  CONTENT: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 50000 // 50KB текста
  },
  IMAGES: {
    MAX_COUNT: 5,
    MAX_SIZE: 10 * 1024 * 1024, // 10MB на изображение
    ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  }
};

// Пагинация по умолчанию
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100
};

// Поля для сортировки
export const SORTABLE_POST_FIELDS = [
  'title',
  'createdAt', 
  'updatedAt',
  'status',
  'authorId'
];

// Статусы для фильтрации
export const FILTERABLE_STATUSES = [
  POST_STATUS.ACTIVE,
  POST_STATUS.INACTIVE,
  POST_STATUS.BLOCKED
];

// Типы поиска
export const SEARCH_TYPES = {
  TITLE: 'title',
  CONTENT: 'content',
  AUTHOR: 'author',
  ALL: 'all'
};

export default {
  POSTS_MESSAGES,
  POST_STATUS,
  USER_ROLES,
  POST_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_POST_FIELDS,
  FILTERABLE_STATUSES,
  SEARCH_TYPES
};
