// Константы и сообщения для модуля Auth
export const AUTH_MESSAGES = {
  // Успешные операции
  USER_REGISTERED: 'User registered successfully',
  USER_LOGGED_IN: 'User logged in successfully', 
  USER_LOGGED_OUT: 'User logged out successfully',
  TOKEN_REFRESHED: 'Token refreshed successfully',
  PASSWORD_RESET_SENT: 'Password reset link sent to email',
  PASSWORD_RESET_SUCCESS: 'Password reset successfully',
  
  // Ошибки
  INVALID_CREDENTIALS: 'Invalid username or password',
  USER_ALREADY_EXISTS: 'Username or email already exists',
  USER_NOT_FOUND: 'User not found',
  INVALID_TOKEN: 'Invalid or expired token',
  TOKEN_REQUIRED: 'Access token required',
  REFRESH_TOKEN_REQUIRED: 'Refresh token required',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  USER_BLOCKED: 'User account is blocked',
  EMAIL_NOT_VERIFIED: 'Email not verified',
  INVALID_RESET_TOKEN: 'Invalid or expired reset token',
  
  // Валидация
  INVALID_EMAIL: 'Invalid email format',
  INVALID_USERNAME: 'Username must be 3-30 characters, letters, numbers, underscore, hyphen only',
  WEAK_PASSWORD: 'Password must be at least 6 characters with letter and number',
  MISSING_FIELDS: 'Missing required fields',
};

export const AUTH_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

export const TOKEN_TYPES = {
  ACCESS: 'access',
  REFRESH: 'refresh',
  RESET: 'reset'
};
