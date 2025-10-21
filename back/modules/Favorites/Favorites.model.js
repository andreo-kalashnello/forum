/**
 * Модель Favorites - работа с базой данных
 */

import db from "../../db/database.js";
import { ValidationUtils } from "../../utils/index.js";

export class FavoritesModel {
  /**
   * Добавить пост в избранное
   */
  static async addFavorite(userId, postId) {
    const favoriteId = ValidationUtils.generateId();
    const query = `
      INSERT INTO favorites (id, userId, postId, createdAt, updatedAt)
      VALUES (?, ?, ?, NOW(), NOW())
    `;

    await db.query(query, [favoriteId, userId, postId]);
    return favoriteId;
  }

  /**
   * Удалить пост из избранного
   */
  static async removeFavorite(userId, postId) {
    const query = `
      DELETE FROM favorites 
      WHERE userId = ? AND postId = ?
    `;

    const result = await db.query(query, [userId, postId]);

    // Проверяем affectedRows в результате
    if (Array.isArray(result) && result[0] && result[0].affectedRows) {
      return result[0].affectedRows > 0;
    } else if (result && result.affectedRows) {
      return result.affectedRows > 0;
    }

    return false;
  }

  /**
   * Проверить, находится ли пост в избранном у пользователя
   */
  static async isFavorite(userId, postId) {
    const query = `
      SELECT id FROM favorites 
      WHERE userId = ? AND postId = ?
      LIMIT 1
    `;

    const result = await db.query(query, [userId, postId]);

    // Обрабатываем разные форматы ответа от БД
    if (Array.isArray(result)) {
      return result.length > 0;
    } else if (result && typeof result === "object") {
      return true; // Найдена одна запись
    }

    return false;
  }

  /**
   * Получить избранные посты пользователя с деталями
   */
  static async getUserFavorites(userId, options = {}) {
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      sortOrder = "DESC",
      postStatus = null,
      dateRange = null,
    } = options;

    const offset = (page - 1) * limit;
    let whereConditions = ["f.userId = ?"];
    let queryParams = [userId];

    // Фильтр по статусу поста
    if (postStatus) {
      whereConditions.push("p.status = ?");
      queryParams.push(postStatus);
    }

    // Фильтр по дате
    if (dateRange) {
      const dateCondition = FavoritesModel._getDateRangeCondition(dateRange);
      if (dateCondition) {
        whereConditions.push(dateCondition);
      }
    }

    const whereClause = whereConditions.join(" AND ");

    const query = `
      SELECT
        f.id as favoriteId,
        f.createdAt as addedAt,
        p.id as postId,
        p.title,
        p.content,
        p.images,
        p.status,
        (SELECT COUNT(*) FROM comments c WHERE c.postId = p.id AND c.status = 'active') as commentsCount,
        (SELECT COUNT(*) FROM likes l WHERE l.entityId = p.id AND l.entityType = 'post' AND l.type = 'like') as likesCount,
        (SELECT COUNT(*) FROM likes l WHERE l.entityId = p.id AND l.entityType = 'post' AND l.type = 'dislike') as dislikesCount,
        p.createdAt as postCreatedAt,
        p.updatedAt as postUpdatedAt,
        p.authorId,
        u.username as authorUsername,
        u.fullName as authorFullName,
        u.avatarUrl as authorAvatar,
        u.role as authorRole
      FROM favorites f
      INNER JOIN posts p ON f.postId = p.id
      INNER JOIN users u ON p.authorId = u.id
      WHERE ${whereClause}
      ORDER BY ${FavoritesModel._getSortField(sortBy)} ${sortOrder}
      LIMIT ${limit} OFFSET ${offset}
    `;

    console.log('🔍 Executing SQL query with params:', { userId, whereClause, queryParams, limit, offset });
    console.log('📝 Full SQL query:', query);
    
    const favorites = await db.query(query, queryParams); // Убрали деструктуризацию!

    console.log('📊 SQL favorites RAW result:', {
      isArray: Array.isArray(favorites),
      count: Array.isArray(favorites) ? favorites.length : (favorites ? 1 : 0),
      rawType: typeof favorites,
      firstItem: favorites?.[0] || favorites,
      allItems: favorites
    });

    // Преобразуем результат в нормальную структуру
    const processedFavorites = (Array.isArray(favorites) ? favorites : (favorites ? [favorites] : []))
      .filter(fav => fav && fav.postId) // Фильтруем пустые результаты
      .map(fav => ({
        id: fav.postId, // ID поста
        title: fav.title,
        content: fav.content,
        images: fav.images, // JSON поле
        status: fav.status,
        commentsCount: fav.commentsCount || 0,
        likesCount: fav.likesCount || 0,
        dislikesCount: fav.dislikesCount || 0,
        createdAt: fav.postCreatedAt,
        updatedAt: fav.postUpdatedAt,
        authorId: fav.authorId,
        authorUsername: fav.authorUsername,
        authorFullName: fav.authorFullName,
        authorAvatar: fav.authorAvatar,
        authorRole: fav.authorRole,
        favoriteId: fav.favoriteId,
        addedAt: fav.addedAt
      }));

    return processedFavorites;
  }

  /**
   * Получить количество избранных постов пользователя
   */
  static async getUserFavoritesCount(userId, filters = {}) {
    const { postStatus = null, dateRange = null } = filters;

    let whereConditions = ["f.userId = ?"];
    let queryParams = [userId];

    if (postStatus) {
      whereConditions.push("p.status = ?");
      queryParams.push(postStatus);
    }

    if (dateRange) {
      const dateCondition = FavoritesModel._getDateRangeCondition(dateRange);
      if (dateCondition) {
        whereConditions.push(dateCondition);
      }
    }

    const whereClause = whereConditions.join(" AND ");

    const query = `
      SELECT COUNT(*) as count
      FROM favorites f
      INNER JOIN posts p ON f.postId = p.id
      WHERE ${whereClause}
    `;

    const result = await db.query(query, queryParams);

    // Обрабатываем результат
    if (Array.isArray(result) && result[0]) {
      return result[0].count || 0;
    } else if (result && typeof result === "object") {
      return result.count || 0;
    }

    return 0;
  }

  /**
   * Получить пользователей, добавивших пост в избранное
   */
  static async getPostFavorites(postId, options = {}) {
    const { page = 1, limit = 10 } = options;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        f.id as favoriteId,
        f.createdAt as addedAt,
        u.id as userId,
        u.username,
        u.fullName,
        u.avatarUrl
      FROM favorites f
      INNER JOIN users u ON f.userId = u.id
      WHERE f.postId = ? AND u.isBlocked = false
      ORDER BY f.createdAt DESC
      LIMIT ${limit} OFFSET ${offset}
    `;

    const favorites = await db.query(query, [postId]);

    // Обрабатываем результат
    if (Array.isArray(favorites)) {
      return favorites;
    } else if (favorites && typeof favorites === "object") {
      return [favorites];
    }

    return [];
  }

  /**
   * Получить количество добавлений поста в избранное
   */
  static async getPostFavoritesCount(postId) {
    const query = `
      SELECT COUNT(*) as count
      FROM favorites f
      INNER JOIN users u ON f.userId = u.id
      WHERE f.postId = ? AND u.isBlocked = false
    `;

    const result = await db.query(query, [postId]);

    // Обрабатываем результат
    if (Array.isArray(result) && result[0]) {
      return result[0].count || 0;
    } else if (result && typeof result === "object") {
      return result.count || 0;
    }

    return 0;
  }

  /**
   * Очистить все избранное пользователя
   */
  static async clearUserFavorites(userId) {
    const query = `DELETE FROM favorites WHERE userId = ?`;
    const result = await db.query(query, [userId]);

    // Обрабатываем результат
    if (Array.isArray(result) && result[0] && result[0].affectedRows) {
      return result[0].affectedRows;
    } else if (result && result.affectedRows) {
      return result.affectedRows;
    }

    return 0;
  }

  /**
   * Получить статистику избранного (для админов)
   */
  static async getFavoritesStats() {
    const queries = {
      totalFavorites: "SELECT COUNT(*) as count FROM favorites",

      uniqueUsers: `
        SELECT COUNT(DISTINCT userId) as count FROM favorites
      `,

      uniquePosts: `
        SELECT COUNT(DISTINCT postId) as count FROM favorites
      `,

      topFavoritedPosts: `
        SELECT 
          p.id,
          p.title,
          p.authorId,
          u.username as authorUsername,
          COUNT(f.id) as favoritesCount
        FROM favorites f
        INNER JOIN posts p ON f.postId = p.id
        INNER JOIN users u ON p.authorId = u.id
        GROUP BY p.id, p.title, p.authorId, u.username
        ORDER BY favoritesCount DESC
        LIMIT 10
      `,

      mostActiveUsers: `
        SELECT 
          u.id,
          u.username,
          u.fullName,
          COUNT(f.id) as favoritesCount
        FROM favorites f
        INNER JOIN users u ON f.userId = u.id
        GROUP BY u.id, u.username, u.fullName
        ORDER BY favoritesCount DESC
        LIMIT 10
      `,

      dailyStats: `
        SELECT 
          DATE(createdAt) as date,
          COUNT(*) as count
        FROM favorites
        WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        GROUP BY DATE(createdAt)
        ORDER BY date DESC
      `,
    };

    const results = {};

    for (const [key, query] of Object.entries(queries)) {
      try {
        const result = await db.query(query);

        if (
          key.includes("Count") ||
          key === "totalFavorites" ||
          key === "uniqueUsers" ||
          key === "uniquePosts"
        ) {
          // Для count запросов
          if (Array.isArray(result) && result[0]) {
            results[key] = result[0].count || 0;
          } else if (result && typeof result === "object") {
            results[key] = result.count || 0;
          } else {
            results[key] = 0;
          }
        } else {
          // Для списков
          if (Array.isArray(result)) {
            results[key] = result;
          } else if (result && typeof result === "object") {
            results[key] = [result];
          } else {
            results[key] = [];
          }
        }
      } catch (error) {
        console.error(`Error in getFavoritesStats for ${key}:`, error.message);
        results[key] =
          key.includes("Count") ||
          key === "totalFavorites" ||
          key === "uniqueUsers" ||
          key === "uniquePosts"
            ? 0
            : [];
      }
    }

    return results;
  }

  /**
   * Удалить избранное по ID (админ функция)
   */
  static async deleteFavoriteById(favoriteId) {
    const query = `DELETE FROM favorites WHERE id = ?`;
    const result = await db.query(query, [favoriteId]);

    // Обрабатываем результат
    if (Array.isArray(result) && result[0] && result[0].affectedRows) {
      return result[0].affectedRows > 0;
    } else if (result && result.affectedRows) {
      return result.affectedRows > 0;
    }

    return false;
  }

  /**
   * Получить детали избранного по ID
   */
  static async getFavoriteById(favoriteId) {
    const query = `
      SELECT 
        f.*,
        p.title as postTitle,
        p.status as postStatus,
        u.username
      FROM favorites f
      INNER JOIN posts p ON f.postId = p.id
      INNER JOIN users u ON f.userId = u.id
      WHERE f.id = ?
    `;

    const result = await db.query(query, [favoriteId]);
    return result[0] || null;
  }

  /**
   * Приватный метод: получить условие для фильтра по дате
   */
  static _getDateRangeCondition(dateRange) {
    switch (dateRange) {
      case "today":
        return "DATE(f.createdAt) = CURDATE()";
      case "week":
        return "f.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
      case "month":
        return "f.createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
      case "year":
        return "f.createdAt >= DATE_SUB(NOW(), INTERVAL 365 DAY)";
      default:
        return null;
    }
  }

  /**
   * Приватный метод: получить поле для сортировки
   */
  static _getSortField(sortBy) {
    const sortFields = {
      createdAt: "f.createdAt",
      postTitle: "p.title",
      postCreatedAt: "p.createdAt",
    };

    return sortFields[sortBy] || "f.createdAt";
  }
}


