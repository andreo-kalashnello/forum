// Константы для Categories модуля
export const CATEGORIES_MESSAGES = {
  // Успешные операции
  CATEGORY_CREATED: 'Category created successfully',
  CATEGORY_UPDATED: 'Category updated successfully',
  CATEGORY_DELETED: 'Category deleted successfully',
  CATEGORY_RETRIEVED: 'Category retrieved successfully',
  CATEGORIES_LIST_RETRIEVED: 'Categories list retrieved successfully',
  CATEGORY_POSTS_RETRIEVED: 'Category posts retrieved successfully',

  // Ошибки валидации
  INVALID_CATEGORY_ID: 'Invalid category ID format',
  INVALID_TITLE: 'Title must be between 3 and 100 characters',
  INVALID_DESCRIPTION: 'Description must be between 10 and 500 characters',
  TITLE_REQUIRED: 'Category title is required',

  // Ошибки доступа
  CATEGORY_NOT_FOUND: 'Category not found',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
  ADMIN_ONLY: 'This action requires administrator privileges',

  // Ошибки бизнес-логики
  CATEGORY_ALREADY_EXISTS: 'A category with this title already exists',
  CATEGORY_TITLE_TAKEN: 'Category title is already taken',
  CANNOT_DELETE_CATEGORY_WITH_POSTS: 'Cannot delete category that has associated posts',
  CATEGORY_IN_USE: 'Category is being used by posts and cannot be deleted',

  // Успешные операции админа
  CATEGORY_CREATED_BY_ADMIN: 'Category has been created by administrator',
  CATEGORY_UPDATED_BY_ADMIN: 'Category has been updated by administrator',
  CATEGORY_DELETED_BY_ADMIN: 'Category has been deleted by administrator'
};

// Роли пользователей (импорт из Auth для консистентности)
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

// Валидация категорий
export const CATEGORY_VALIDATION = {
  TITLE: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 100
  },
  DESCRIPTION: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 500
  }
};

// Пагинация по умолчанию
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100
};

// Поля для сортировки категорий
export const SORTABLE_CATEGORY_FIELDS = [
  'title',
  'createdAt',
  'updatedAt',
  'postsCount'
];

// Поля для сортировки постов в категории
export const SORTABLE_POSTS_FIELDS = [
  'createdAt',
  'updatedAt', 
  'title',
  'authorUsername',
  'likesCount',
  'dislikesCount',
  'commentsCount'
];
