// Likes Model - работа с базой данных
import db from '../../db/database.js';
import { v4 as uuidv4 } from 'uuid';

export default class LikesModel {

  // Добавить или обновить лайк
  static async addOrUpdateLike(likeData) {
    const { authorId, entityId, entityType, type } = likeData;

    try {
      console.log('👍 Adding/updating like:', { 
        authorId, 
        entityId, 
        entityType, 
        type 
      });

      // Проверяем, есть ли уже лайк от этого пользователя
      const existingLike = await this.getUserLikeForEntity(authorId, entityId, entityType);

      if (existingLike) {
        if (existingLike.type === type) {
          // Если тот же тип лайка - удаляем (toggle)
          await this.deleteLike(existingLike.id);
          console.log('✅ Like removed (toggle):', existingLike.id);
          return { action: 'removed', likeId: existingLike.id };
        } else {
          // Если другой тип - обновляем
          const updatedLike = await this.updateLike(existingLike.id, { type });
          console.log('✅ Like updated:', updatedLike.id);
          return { action: 'updated', like: updatedLike };
        }
      } else {
        // Создаем новый лайк
        const newLike = await this.createLike(likeData);
        console.log('✅ Like created:', newLike.id);
        return { action: 'created', like: newLike };
      }
    } catch (error) {
      console.error('❌ Add/update like error:', error.message);
      throw error;
    }
  }

  // Создать новый лайк
  static async createLike(likeData) {
    const { authorId, entityId, entityType, type } = likeData;
    const likeId = uuidv4();

    try {
      const query = `
        INSERT INTO likes (id, authorId, entityId, entityType, type, createdAt)
        VALUES (?, ?, ?, ?, ?, NOW())
      `;

      await db.query(query, [likeId, authorId, entityId, entityType, type]);

      // Возвращаем созданный лайк
      return await this.getLikeById(likeId);
    } catch (error) {
      console.error('❌ Create like error:', error.message);
      throw error;
    }
  }

  // Обновить лайк
  static async updateLike(likeId, updateData) {
    try {
      const { type } = updateData;
      
      const query = `
        UPDATE likes 
        SET type = ?
        WHERE id = ?
      `;

      await db.query(query, [type, likeId]);

      // Возвращаем обновленный лайк
      return await this.getLikeById(likeId);
    } catch (error) {
      console.error('❌ Update like error:', error.message);
      throw error;
    }
  }

  // Удалить лайк
  static async deleteLike(likeId) {
    try {
      const like = await this.getLikeById(likeId);
      if (!like) {
        throw new Error('Like not found');
      }

      const query = `DELETE FROM likes WHERE id = ?`;
      await db.query(query, [likeId]);

      console.log('✅ Like deleted:', likeId);
      return like;
    } catch (error) {
      console.error('❌ Delete like error:', error.message);
      throw error;
    }
  }

  // Получить лайк по ID
  static async getLikeById(likeId) {
    try {
      const query = `
        SELECT 
          l.id,
          l.authorId,
          l.entityId,
          l.entityType,
          l.type,
          l.createdAt,
          u.username as authorUsername,
          u.fullName as authorFullName
        FROM likes l
        INNER JOIN users u ON l.authorId = u.id
        WHERE l.id = ?
      `;

      const rows = await db.query(query, [likeId]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('❌ Get like by ID error:', error.message);
      throw error;
    }
  }

  // Получить лайк пользователя для конкретной сущности
  static async getUserLikeForEntity(authorId, entityId, entityType) {
    try {
      const query = `
        SELECT 
          l.id,
          l.authorId,
          l.entityId,
          l.entityType,
          l.type,
          l.createdAt
        FROM likes l
        WHERE l.authorId = ? AND l.entityId = ? AND l.entityType = ?
      `;

      const rows = await db.query(query, [authorId, entityId, entityType]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('❌ Get user like for entity error:', error.message);
      throw error;
    }
  }

  // Получить лайки сущности (поста или комментария)
  static async getEntityLikes(entityId, entityType, options = {}) {
    const {
      page = 1,
      limit = 20,
      type = null,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = options;

    try {
      console.log('👍 Getting entity likes:', { 
        entityId, 
        entityType,
        page, 
        limit,
        type,
        sortBy,
        sortOrder 
      });

      // Основной запрос для получения лайков
      let dataQuery = `
        SELECT 
          l.id,
          l.authorId,
          l.entityId,
          l.entityType,
          l.type,
          l.createdAt,
          u.username as authorUsername,
          u.fullName as authorFullName,
          u.avatarUrl as authorAvatar
        FROM likes l
        INNER JOIN users u ON l.authorId = u.id
        WHERE l.entityId = ? AND l.entityType = ?
      `;

      // Запрос для подсчета
      let countQuery = `
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN type = 'like' THEN 1 END) as totalLikes,
          COUNT(CASE WHEN type = 'dislike' THEN 1 END) as totalDislikes
        FROM likes l
        WHERE l.entityId = ? AND l.entityType = ?
      `;

      const baseParams = [entityId, entityType];
      const countParams = [entityId, entityType];

      // Добавляем фильтр по типу если указан
      if (type) {
        const typeCondition = ` AND l.type = ?`;
        dataQuery += typeCondition;
        countQuery += typeCondition;
        baseParams.push(type);
        countParams.push(type);
      }

      // Валидируем поле сортировки для безопасности
      const allowedSortFields = ['createdAt', 'type'];
      const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
      const safeSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

      // Сортировка
      dataQuery += ` ORDER BY l.${safeSortBy} ${safeSortOrder}`;

      // Убеждаемся что page и limit - числа
      const safeLimit = Math.max(1, parseInt(limit) || 20);
      const safePage = Math.max(1, parseInt(page) || 1);
      const offset = (safePage - 1) * safeLimit;
      
      // Пагинация
      dataQuery += ` LIMIT ${safeLimit} OFFSET ${offset}`;

      // Выполняем запросы по отдельности
      const likes = await db.query(dataQuery, baseParams);
      const countResult = await db.query(countQuery, countParams);

      const stats = countResult[0];
      const totalLikes = stats?.total || 0;
      const totalPages = Math.ceil(totalLikes / safeLimit);

      console.log('✅ Entity likes retrieved:', { 
        entityId,
        entityType,
        count: likes.length,
        totalLikes: stats?.totalLikes || 0,
        totalDislikes: stats?.totalDislikes || 0 
      });

      return {
        likes,
        pagination: {
          currentPage: safePage,
          totalPages,
          totalLikes,
          limit: safeLimit,
          hasNextPage: safePage < totalPages,
          hasPrevPage: safePage > 1
        },
        stats: {
          totalLikes: stats?.totalLikes || 0,
          totalDislikes: stats?.totalDislikes || 0,
          netLikes: (stats?.totalLikes || 0) - (stats?.totalDislikes || 0)
        }
      };
    } catch (error) {
      console.error('❌ Get entity likes error:', error.message);
      throw error;
    }
  }

  // Получить лайки пользователя
  static async getUserLikes(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      entityType = null,
      type = null,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = options;

    try {
      let dataQuery = `
        SELECT 
          l.id,
          l.authorId,
          l.entityId,
          l.entityType,
          l.type,
          l.createdAt,
          CASE 
            WHEN l.entityType = 'post' THEN p.title
            WHEN l.entityType = 'comment' THEN SUBSTRING(c.content, 1, 100)
            ELSE NULL
          END as entityTitle
        FROM likes l
        LEFT JOIN posts p ON l.entityId = p.id AND l.entityType = 'post'
        LEFT JOIN comments c ON l.entityId = c.id AND l.entityType = 'comment'
        WHERE l.authorId = ?
      `;

      let countQuery = `
        SELECT COUNT(*) as total
        FROM likes l
        WHERE l.authorId = ?
      `;

      const baseParams = [userId];
      const countParams = [userId];

      if (entityType) {
        const entityTypeCondition = ` AND l.entityType = ?`;
        dataQuery += entityTypeCondition;
        countQuery += entityTypeCondition;
        baseParams.push(entityType);
        countParams.push(entityType);
      }

      if (type) {
        const typeCondition = ` AND l.type = ?`;
        dataQuery += typeCondition;
        countQuery += typeCondition;
        baseParams.push(type);
        countParams.push(type);
      }

      // Валидируем поле сортировки для безопасности
      const allowedSortFields = ['createdAt', 'type', 'entityType'];
      const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
      const safeSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

      dataQuery += ` ORDER BY l.${safeSortBy} ${safeSortOrder}`;
      
      // Убеждаемся что page и limit - числа
      const safeLimit = Math.max(1, parseInt(limit) || 20);
      const safePage = Math.max(1, parseInt(page) || 1);
      const offset = (safePage - 1) * safeLimit;
      
      dataQuery += ` LIMIT ${safeLimit} OFFSET ${offset}`;

      // Выполняем запросы по отдельности
      const likes = await db.query(dataQuery, baseParams);
      const countResult = await db.query(countQuery, countParams);

      const totalLikes = countResult[0]?.total || 0;
      const totalPages = Math.ceil(totalLikes / safeLimit);

      return {
        likes,
        pagination: {
          currentPage: safePage,
          totalPages,
          totalLikes,
          limit: safeLimit,
          hasNextPage: safePage < totalPages,
          hasPrevPage: safePage > 1
        }
      };
    } catch (error) {
      console.error('❌ Get user likes error:', error.message);
      throw error;
    }
  }

  // Получить статистику лайков
  static async getLikesStats() {
    try {
      const statsQuery = `
        SELECT 
          COUNT(*) as totalLikes,
          COUNT(CASE WHEN type = 'like' THEN 1 END) as totalPositiveLikes,
          COUNT(CASE WHEN type = 'dislike' THEN 1 END) as totalNegativeLikes,
          COUNT(CASE WHEN entityType = 'post' THEN 1 END) as postLikes,
          COUNT(CASE WHEN entityType = 'comment' THEN 1 END) as commentLikes,
          COUNT(CASE WHEN DATE(createdAt) = CURDATE() THEN 1 END) as todayLikes,
          COUNT(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as weekLikes
        FROM likes
      `;

      const topLikedPostsQuery = `
        SELECT 
          p.id,
          p.title,
          COUNT(l.id) as likesCount,
          COUNT(CASE WHEN l.type = 'like' THEN 1 END) as positiveLikes,
          COUNT(CASE WHEN l.type = 'dislike' THEN 1 END) as negativeLikes
        FROM posts p
        INNER JOIN likes l ON p.id = l.entityId AND l.entityType = 'post'
        WHERE p.status = 'active'
        GROUP BY p.id, p.title
        ORDER BY likesCount DESC
        LIMIT 10
      `;

      const topLikedCommentsQuery = `
        SELECT 
          c.id,
          SUBSTRING(c.content, 1, 100) as contentPreview,
          COUNT(l.id) as likesCount,
          COUNT(CASE WHEN l.type = 'like' THEN 1 END) as positiveLikes,
          COUNT(CASE WHEN l.type = 'dislike' THEN 1 END) as negativeLikes
        FROM comments c
        INNER JOIN likes l ON c.id = l.entityId AND l.entityType = 'comment'
        WHERE c.status = 'active'
        GROUP BY c.id, c.content
        ORDER BY likesCount DESC
        LIMIT 10
      `;

      const topLikersQuery = `
        SELECT 
          u.id,
          u.username,
          u.fullName,
          COUNT(l.id) as totalLikesGiven,
          COUNT(CASE WHEN l.type = 'like' THEN 1 END) as positiveLikesGiven,
          COUNT(CASE WHEN l.type = 'dislike' THEN 1 END) as negativeLikesGiven
        FROM users u
        INNER JOIN likes l ON u.id = l.authorId
        GROUP BY u.id, u.username, u.fullName
        ORDER BY totalLikesGiven DESC
        LIMIT 10
      `;

      // Выполняем запросы по отдельности
      const stats = await db.query(statsQuery);
      const topLikedPosts = await db.query(topLikedPostsQuery);
      const topLikedComments = await db.query(topLikedCommentsQuery);
      const topLikers = await db.query(topLikersQuery);

      return {
        overview: stats[0],
        topLikedPosts,
        topLikedComments,
        topLikers
      };
    } catch (error) {
      console.error('❌ Get likes statistics error:', error.message);
      throw error;
    }
  }

  // Обновить счетчики лайков для поста
  static async updatePostLikesCount(postId) {
    try {
      const query = `
        UPDATE posts 
        SET likesCount = (
          SELECT COUNT(*) FROM likes 
          WHERE entityId = ? AND entityType = 'post' AND type = 'like'
        ) - (
          SELECT COUNT(*) FROM likes 
          WHERE entityId = ? AND entityType = 'post' AND type = 'dislike'
        )
        WHERE id = ?
      `;

      await db.query(query, [postId, postId, postId]);
      console.log('✅ Post likes count updated:', postId);
    } catch (error) {
      console.error('❌ Update post likes count error:', error.message);
      throw error;
    }
  }

  // Обновить счетчики лайков для комментария
  static async updateCommentLikesCount(commentId) {
    try {
      const query = `
        UPDATE comments 
        SET likesCount = (
          SELECT COUNT(*) FROM likes 
          WHERE entityId = ? AND entityType = 'comment' AND type = 'like'
        ) - (
          SELECT COUNT(*) FROM likes 
          WHERE entityId = ? AND entityType = 'comment' AND type = 'dislike'
        )
        WHERE id = ?
      `;

      await db.query(query, [commentId, commentId, commentId]);
      console.log('✅ Comment likes count updated:', commentId);
    } catch (error) {
      console.error('❌ Update comment likes count error:', error.message);
      throw error;
    }
  }

  // Обновить рейтинг пользователя
  // 🎯 РАСЧЁТ РЕЙТИНГА (альтернативная реализация через SQL)
  // Вызывается автоматически после каждого лайка/дизлайка
  // Основная реализация находится в: back/modules/Users/Users.model.js → recalculateUserRating()
  static async updateUserRating(userId) {
    try {
      // Продвинутая формула рейтинга:
      // (Лайки на постах × 2) + (Лайки на комментариях × 1) - (Дизлайки на постах × 1) - (Дизлайки на комментариях × 0.5)
      const query = `
        UPDATE users 
        SET rating = GREATEST(0, ROUND(
          COALESCE((SELECT COUNT(*) FROM likes l 
           INNER JOIN posts p ON l.entityId = p.id 
           WHERE p.authorId = ? AND l.entityType = 'post' AND l.type = 'like'), 0) * 2 +
          COALESCE((SELECT COUNT(*) FROM likes l 
           INNER JOIN comments c ON l.entityId = c.id 
           WHERE c.authorId = ? AND l.entityType = 'comment' AND l.type = 'like'), 0) -
          COALESCE((SELECT COUNT(*) FROM likes l 
           INNER JOIN posts p ON l.entityId = p.id 
           WHERE p.authorId = ? AND l.entityType = 'post' AND l.type = 'dislike'), 0) -
          COALESCE((SELECT COUNT(*) FROM likes l 
           INNER JOIN comments c ON l.entityId = c.id 
           WHERE c.authorId = ? AND l.entityType = 'comment' AND l.type = 'dislike'), 0) * 0.5
        ))
        WHERE id = ?
      `;

      await db.query(query, [userId, userId, userId, userId, userId]);
      console.log('✅ User rating updated:', userId);
    } catch (error) {
      console.error('❌ Update user rating error:', error.message);
      throw error;
    }
  }
}
