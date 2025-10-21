import { v4 as uuidv4 } from 'uuid';

class ValidationUtils {
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static isValidUsername(username) {
    // 3-30 символов, буквы, цифры, подчеркивание, дефис
    const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/;
    return usernameRegex.test(username);
  }

  static sanitizeString(str) {
    if (typeof str !== 'string') return '';
    return str.trim().replace(/\s+/g, ' '); // убираем лишние пробелы
  }

  static generateId() {
    return uuidv4();
  }

  static validatePostTitle(title) {
    if (!title || title.trim().length < 5) {
      throw new Error('Post title must be at least 5 characters long');
    }
    if (title.length > 255) {
      throw new Error('Post title must be less than 255 characters');
    }
    return true;
  }

  static validatePostContent(content) {
    if (!content || content.trim().length < 10) {
      throw new Error('Post content must be at least 10 characters long');
    }
    if (content.length > 65535) {
      throw new Error('Post content is too long');
    }
    return true;
  }

  static validateCommentContent(content) {
    if (!content || content.trim().length < 1) {
      throw new Error('Comment cannot be empty');
    }
    if (content.length > 2000) {
      throw new Error('Comment must be less than 2000 characters');
    }
    return true;
  }

  static isValidUUID(id) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
  }
}

export default ValidationUtils;
