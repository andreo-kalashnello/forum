import { readFileSync } from 'fs';
import { resolve } from 'path';

// Функция для загрузки .env файла
const loadEnvFile = (filePath) => {
  try {
    const envFile = readFileSync(filePath, 'utf8');
    const lines = envFile.split('\n');
    
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [key, ...valueParts] = trimmed.split('=');
        const value = valueParts.join('=');
        process.env[key.trim()] = value.trim();
      }
    });
  } catch (error) {
    console.warn(`Warning: Could not load env file ${filePath}`);
  }
};

// Загружаем .env.local файл
loadEnvFile(resolve(process.cwd(), '../.env.local'));

export const NODE_ENV = process.env.NODE_ENV || 'local';

export const PORT = process.env.BACK_PORT || 5000;
export const HOST = process.env.BACK_HOST || 'localhost';
export const FRONT_HOST = process.env.FRONT_HOST || 'localhost';
export const FRONT_PORT = process.env.FRONT_PORT || 3000;

export const DB_HOST = process.env.DB_HOST || 'localhost';
export const DB_PORT = process.env.DB_PORT || 3306;
export const DB_USER = process.env.DB_USER || 'forum_user';
export const DB_PASSWORD = process.env.DB_PASSWORD || 'forum_password_2024';
export const DB_NAME = process.env.DB_NAME || 'forum_local';

export const JWT_SECRET = process.env.JWT_SECRET || 'local_development_jwt_secret_key';

export const ACCESS_TOKEN_LIFETIME = process.env.ACCESS_TOKEN_LIFETIME || '15m';
export const REFRESH_TOKEN_LIFETIME = process.env.REFRESH_TOKEN_LIFETIME || '7d';

export const ACCESS_TOKEN_NAME = process.env.ACCESS_TOKEN_NAME || 'access_token';
export const REFRESH_TOKEN_NAME = process.env.REFRESH_TOKEN_NAME || 'refresh_token';

export const EMAIL_HOST = process.env.EMAIL_HOST;
export const EMAIL_PORT = process.env.EMAIL_PORT;
export const EMAIL_USER = process.env.EMAIL_USER;
export const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;
