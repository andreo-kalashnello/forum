import db from "../../db/database.js";
import { ValidationUtils } from "../../utils/index.js";

class AuthModel {
  // Создание нового пользователя
  static async createUser(userData) {
    const { id, username, password, fullName, email, role = "user" } = userData;

    const query = `
      INSERT INTO users (id, username, password, fullName, email, role, emailVerified, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, false, NOW(), NOW())
    `;

    await db.query(query, [id, username, password, fullName, email, role]);
    return id;
  }

  // Поиск пользователя по username или email
  static async findUserByUsernameOrEmail(usernameOrEmail) {
    const query = `
      SELECT id, username, password, fullName, email, avatarUrl, rating, role, isBlocked, emailVerified
      FROM users 
      WHERE username = ? OR email = ?
      LIMIT 1
    `;

    const rows = await db.query(query, [usernameOrEmail, usernameOrEmail]);
    return rows[0] || null;
  }

  // Поиск пользователя по ID
  static async findUserById(userId) {
    const query = `
      SELECT id, username, fullName, email, avatarUrl, rating, role, isBlocked, emailVerified, createdAt, updatedAt
      FROM users 
      WHERE id = ?
      LIMIT 1
    `;

    const rows = await db.query(query, [userId]);
    return rows[0] || null;
  }

  // Проверка существования пользователя
  static async checkUserExists(username, email) {
    const query = `
      SELECT id, username, email 
      FROM users 
      WHERE username = ? OR email = ?
      LIMIT 1
    `;

    const rows = await db.query(query, [username, email]);
    return rows[0] || null;
  }

  // Сохранение refresh токена
  static async saveRefreshToken(sessionData) {
    const { id, userId, refreshToken, userAgent, ipAddress, expiresAt } =
      sessionData;

    const query = `
      INSERT INTO user_sessions (id, userId, refreshToken, userAgent, ipAddress, expiresAt, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;

    await db.query(query, [
      id,
      userId,
      refreshToken,
      userAgent,
      ipAddress,
      expiresAt,
    ]);
  }

  // Поиск сессии по refresh токену
  static async findSessionByRefreshToken(refreshToken) {
    const query = `
      SELECT s.id, s.userId, s.refreshToken, s.expiresAt,
             u.username, u.role, u.isBlocked
      FROM user_sessions s
      JOIN users u ON s.userId = u.id
      WHERE s.refreshToken = ? AND s.expiresAt > NOW()
      LIMIT 1
    `;

    const rows = await db.query(query, [refreshToken]);
    return rows[0] || null;
  }

  // Удаление сессии (logout)
  static async deleteSession(refreshToken) {
    const query = `DELETE FROM user_sessions WHERE refreshToken = ?`;
    await db.query(query, [refreshToken]);
  }

  // Удаление всех сессий пользователя
  static async deleteAllUserSessions(userId) {
    const query = `DELETE FROM user_sessions WHERE userId = ?`;
    await db.query(query, [userId]);
  }

  // Очистка просроченных сессий
  static async cleanExpiredSessions() {
    const query = `DELETE FROM user_sessions WHERE expiresAt <= NOW()`;
    await db.query(query);
  }

  // Установка токена сброса пароля
  static async setPasswordResetToken(userId, token, expiresAt) {
    const query = `
      UPDATE users 
      SET resetPasswordToken = ?, resetPasswordExpires = ?, updatedAt = NOW()
      WHERE id = ?
    `;

    await db.query(query, [token, expiresAt, userId]);
  }

  // Поиск пользователя по токену сброса пароля
  static async findUserByResetToken(token) {
    const query = `
      SELECT id, username, email, resetPasswordExpires
      FROM users 
      WHERE resetPasswordToken = ? AND resetPasswordExpires > NOW()
      LIMIT 1
    `;

    const rows = await db.query(query, [token]);
    return rows[0] || null;
  }

  // Обновление пароля и очистка токена сброса
  static async updatePassword(userId, hashedPassword) {
    const query = `
      UPDATE users 
      SET password = ?, resetPasswordToken = NULL, resetPasswordExpires = NULL, updatedAt = NOW()
      WHERE id = ?
    `;

    await db.query(query, [hashedPassword, userId]);
  }

  // Подтверждение email
  static async verifyEmail(userId) {
    const query = `
      UPDATE users 
      SET emailVerified = true, updatedAt = NOW()
      WHERE id = ?
    `;

    await db.query(query, [userId]);
  }
}

export default AuthModel;
