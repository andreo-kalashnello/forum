import db from '../../db/database.js';

class UsersModel {
  static async getAllUsers(options = {}) {
    const {
      page = 1,
      limit = 10,
      role = null,
      isBlocked = null,
      search = null,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = options;

    const validPage = Math.max(1, parseInt(page) || 1);
    const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const validOffset = (validPage - 1) * validLimit;

    const allowedSortFields = ['username', 'fullName', 'email', 'rating', 'createdAt', 'updatedAt'];
    const validSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const validSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    let whereClause = '';
    let params = [];

    const conditions = [];
    
    if (role && ['user', 'admin'].includes(role)) {
      conditions.push('role = ?');
      params.push(role);
    }

    if (isBlocked === true || isBlocked === false) {
      conditions.push('isBlocked = ?');
      params.push(isBlocked ? 1 : 0);
    }

    if (search && search.trim().length > 0) {
      conditions.push('(username LIKE ? OR fullName LIKE ? OR email LIKE ?)');
      const searchTerm = `%${search.trim()}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (conditions.length > 0) {
      whereClause = ' WHERE ' + conditions.join(' AND ');
    }

    const dataQuery = `
      SELECT id, username, fullName, email, avatarUrl, rating, role, isBlocked, 
             emailVerified, createdAt, updatedAt
      FROM users${whereClause}
      ORDER BY ${validSortBy} ${validSortOrder}
      LIMIT ${validLimit} OFFSET ${validOffset}
    `;

    const countQuery = `SELECT COUNT(*) as total FROM users${whereClause}`;

    try {
      const [rows, countRows] = await Promise.all([
        db.query(dataQuery, params),
        db.query(countQuery, params)
      ]);

      const total = countRows[0].total;

      return {
        users: rows,
        pagination: {
          currentPage: validPage,
          totalPages: Math.ceil(total / validLimit),
          totalUsers: total,
          limit: validLimit
        }
      };
    } catch (error) {
      console.error('Error in getAllUsers:', error);
      throw error;
    }
  }

  static async getUserById(userId) {
    const query = `
      SELECT 
        u.id, 
        u.username, 
        u.fullName, 
        u.email, 
        u.avatarUrl, 
        u.rating, 
        u.role, 
        u.isBlocked,
        u.emailVerified, 
        u.createdAt, 
        u.updatedAt,
        (SELECT COUNT(*) FROM posts WHERE authorId = u.id AND status = 'active') as postsCount,
        (SELECT COUNT(*) FROM comments WHERE authorId = u.id AND status = 'active') as commentsCount
      FROM users u
      WHERE u.id = ?
      LIMIT 1
    `;
    
    const rows = await db.query(query, [userId]);
    return rows[0] || null;
  }

  static async getUserByIdWithPassword(userId) {
    const query = `
      SELECT id, username, password
      FROM users 
      WHERE id = ?
      LIMIT 1
    `;
    
    const rows = await db.query(query, [userId]);
    return rows[0] || null;
  }

  static async getUserByUsername(username) {
    const query = `
      SELECT id, username, fullName, email, avatarUrl, rating, role, isBlocked,
             emailVerified, createdAt, updatedAt
      FROM users 
      WHERE username = ?
      LIMIT 1
    `;
    
    const rows = await db.query(query, [username]);
    return rows[0] || null;
  }

  static async updateUser(userId, updateData) {
    const allowedFields = ['username', 'fullName', 'email', 'avatarUrl'];
    const updates = [];
    const params = [];

    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key) && updateData[key] !== undefined) {
        updates.push(`${key} = ?`);
        params.push(updateData[key]);
      }
    });

    if (updates.length === 0) {
      throw new Error('No valid fields to update');
    }

    updates.push('updatedAt = NOW()');
    params.push(userId);

    const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = ?
    `;

    const result = await db.query(query, params);
    
    if (result.affectedRows === 0) {
      throw new Error('User not found');
    }

    return await this.getUserById(userId);
  }

  static async updateUserAvatar(userId, avatarUrl) {
    const query = `
      UPDATE users 
      SET avatarUrl = ?, updatedAt = NOW()
      WHERE id = ?
    `;

    const result = await db.query(query, [avatarUrl, userId]);
    
    if (result.affectedRows === 0) {
      throw new Error('User not found');
    }

    return await this.getUserById(userId);
  }

  static async toggleUserBlock(userId, isBlocked) {
    const query = `
      UPDATE users 
      SET isBlocked = ?, updatedAt = NOW()
      WHERE id = ?
    `;

    const result = await db.query(query, [isBlocked, userId]);
    
    if (result.affectedRows === 0) {
      throw new Error('User not found');
    }

    return await this.getUserById(userId);
  }

  static async updateUserRole(userId, role) {
    const query = `
      UPDATE users 
      SET role = ?, updatedAt = NOW()
      WHERE id = ?
    `;

    const result = await db.query(query, [role, userId]);
    
    if (result.affectedRows === 0) {
      throw new Error('User not found');
    }

    return await this.getUserById(userId);
  }

  static async deleteUser(userId) {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const query = 'DELETE FROM users WHERE id = ?';
    const result = await db.query(query, [userId]);
    
    if (result.affectedRows === 0) {
      throw new Error('Failed to delete user');
    }

    return user;
  }

  static async updateUserRating(userId, newRating) {
    const query = `
      UPDATE users 
      SET rating = ?, updatedAt = NOW()
      WHERE id = ?
    `;

    const result = await db.query(query, [newRating, userId]);
    
    if (result.affectedRows === 0) {
      throw new Error('User not found');
    }

    return await this.getUserById(userId);
  }

  static async recalculateUserRating(userId) {
    const ratingQuery = `
      SELECT 
        COALESCE(
          -- 📈 Лайки на постах пользователя × 2 (больший вес)
          (SELECT COUNT(*) FROM likes l 
           INNER JOIN posts p ON l.entityId = p.id 
           WHERE p.authorId = ? AND l.entityType = 'post' AND l.type = 'like'), 0) * 2 +
          -- 📈 Лайки на комментариях пользователя × 1
          (SELECT COUNT(*) FROM likes l 
           INNER JOIN comments c ON l.entityId = c.id 
           WHERE c.authorId = ? AND l.entityType = 'comment' AND l.type = 'like'), 0) -
          -- 📉 Дизлайки на постах пользователя × 1 (штраф)
          (SELECT COUNT(*) FROM likes l 
           INNER JOIN posts p ON l.entityId = p.id 
           WHERE p.authorId = ? AND l.entityType = 'post' AND l.type = 'dislike'), 0) -
          -- 📉 Дизлайки на комментариях пользователя × 0.5 (меньший штраф)
          (SELECT COUNT(*) FROM likes l 
           INNER JOIN comments c ON l.entityId = c.id 
           WHERE c.authorId = ? AND l.entityType = 'comment' AND l.type = 'dislike'), 0) * 0.5
        as calculatedRating
    `;

    const rows = await db.query(ratingQuery, [userId, userId, userId, userId]);
    
    const newRating = Math.max(0, Math.round(rows[0].calculatedRating)); 

    return await this.updateUserRating(userId, newRating);
  }

  static async getUsersStats() {
    const statsQuery = `
      SELECT 
        COUNT(*) as totalUsers,
        COUNT(CASE WHEN role = 'admin' THEN 1 END) as adminCount,
        COUNT(CASE WHEN role = 'user' THEN 1 END) as userCount,
        COUNT(CASE WHEN isBlocked = true THEN 1 END) as blockedCount,
        COUNT(CASE WHEN emailVerified = true THEN 1 END) as verifiedCount,
        COUNT(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as newUsersThisWeek,
        COUNT(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as newUsersThisMonth
      FROM users
    `;

    const rows = await db.query(statsQuery);
    return rows[0];
  }

  static async updatePassword(userId, hashedPassword) {
    const query = `
      UPDATE users 
      SET password = ?, updatedAt = NOW() 
      WHERE id = ?
    `;
    
    await db.query(query, [hashedPassword, userId]);
    return true;
  }
}

export default UsersModel;
