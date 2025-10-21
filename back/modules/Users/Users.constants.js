// Сообщения для Users модуля
export const USERS_MESSAGES = {
  // Успех
  USER_UPDATED: 'User profile updated successfully',
  USER_DELETED: 'User deleted successfully',
  USER_BLOCKED: 'User blocked successfully',
  USER_UNBLOCKED: 'User unblocked successfully',
  AVATAR_UPDATED: 'Avatar updated successfully',
  ROLE_UPDATED: 'User role updated successfully',
  
  // Ошибки
  USER_NOT_FOUND: 'User not found',
  INVALID_USER_ID: 'Invalid user ID',
  USERNAME_TAKEN: 'Username is already taken',
  EMAIL_TAKEN: 'Email is already taken',
  CANNOT_DELETE_SELF: 'You cannot delete your own account',
  CANNOT_BLOCK_SELF: 'You cannot block your own account',
  CANNOT_CHANGE_OWN_ROLE: 'You cannot change your own role',
  INSUFFICIENT_PERMISSIONS: 'Insufficient permissions to perform this action',
  INVALID_ROLE: 'Invalid role specified',
  NO_CHANGES_MADE: 'No changes were made to the user profile',
  
  // Валидация
  INVALID_USERNAME_FORMAT: 'Username must be 3-50 characters long and contain only letters, numbers, and underscores',
  INVALID_EMAIL_FORMAT: 'Please provide a valid email address',
  INVALID_FULLNAME: 'Full name must be between 2 and 100 characters',
  AVATAR_UPLOAD_ERROR: 'Error uploading avatar',
  UNSUPPORTED_FILE_TYPE: 'Unsupported file type. Please use JPG, PNG, or GIF',
  FILE_TOO_LARGE: 'File is too large. Maximum size is 5MB',
  
  // Поиск и фильтрация
  INVALID_PAGE_NUMBER: 'Page number must be a positive integer',
  INVALID_LIMIT: 'Limit must be between 1 and 100',
  INVALID_SORT_FIELD: 'Invalid sort field',
  INVALID_SORT_ORDER: 'Sort order must be ASC or DESC'
};

// Роли пользователей
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

// Допустимые поля для обновления профиля
export const UPDATABLE_USER_FIELDS = [
  'username',
  'fullName', 
  'email',
  'avatarUrl'
];

// Поля для сортировки пользователей
export const SORTABLE_USER_FIELDS = [
  'username',
  'fullName',
  'email',
  'rating',
  'createdAt',
  'updatedAt'
];

// Настройки пагинации
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100
};

// Настройки загрузки файлов
export const UPLOAD_CONFIG = {
  AVATAR_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_AVATAR_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  AVATAR_UPLOAD_PATH: 'uploads/avatars/',
  DEFAULT_AVATAR: '/uploads/avatars/default-avatar.png'
};

// Валидация пользователей
export const USER_VALIDATION = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 50,
    PATTERN: /^[a-zA-Z0-9_]+$/
  },
  FULLNAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  }
};

export default {
  USERS_MESSAGES,
  USER_ROLES,
  UPDATABLE_USER_FIELDS,
  SORTABLE_USER_FIELDS,
  PAGINATION_DEFAULTS,
  UPLOAD_CONFIG,
  USER_VALIDATION
};
