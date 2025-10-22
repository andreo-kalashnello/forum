import db from "../../db/database.js";
import { v4 as uuidv4 } from "uuid";

class CommentsModel {
  static async getPostComments(postId, options = {}) {
    const {
      page = 1,
      limit = 20,
      status = "active",
      sortBy = "createdAt",
      sortOrder = "ASC",
    } = options;

    try {
      console.log("💬 Getting post comments with params:", {
        postId,
        page,
        limit,
        status,
        sortBy,
        sortOrder,
        "typeof page": typeof page,
        "typeof limit": typeof limit,
      });

      let dataQuery = `
        SELECT 
          c.id,
          c.content,
          c.status,
          c.parentId,
          (SELECT COUNT(*) FROM likes WHERE entityId = c.id AND entityType = 'comment' AND type = 'like') as likesCount,
          (SELECT COUNT(*) FROM likes WHERE entityId = c.id AND entityType = 'comment' AND type = 'dislike') as dislikesCount,
          (SELECT COUNT(*) FROM comments WHERE parentId = c.id) as repliesCount,
          c.createdAt,
          c.updatedAt,
          c.authorId,
          u.username as authorUsername,
          u.fullName as authorFullName,
          u.avatarUrl as authorAvatar,
          u.role as authorRole
        FROM comments c
        INNER JOIN users u ON c.authorId = u.id
        WHERE c.postId = ?
      `;

      let countQuery = `
        SELECT COUNT(*) as total
        FROM comments c
        WHERE c.postId = ?
      `;

      const baseParams = [postId];
      const countParams = [postId];

      if (status) {
        const statusCondition = ` AND c.status = ?`;
        dataQuery += statusCondition;
        countQuery += statusCondition;
        baseParams.push(status);
        countParams.push(status);
      }

      const allowedSortFields = [
        "createdAt",
        "updatedAt",
        "likesCount",
        "status",
      ];
      const safeSortBy = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";
      const safeSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase())
        ? sortOrder.toUpperCase()
        : "ASC";

      const safeLimit = Math.max(1, parseInt(limit) || 20);
      const safePage = Math.max(1, parseInt(page) || 1);
      const offset = (safePage - 1) * safeLimit;

      dataQuery += ` ORDER BY c.${safeSortBy} ${safeSortOrder}`;

      dataQuery += ` LIMIT ${safeLimit} OFFSET ${offset}`;

      console.log("📝 Executing queries:", {
        dataQuery,
        dataParams: baseParams,
        countQuery,
        countParams,
        safeLimit,
        safePage,
        offset,
      });

      console.log("📝 Executing data query first...");
      const comments = await db.query(dataQuery, baseParams);
      console.log("✅ Data query completed, results:", comments.length);

      console.log("📝 Executing count query...");
      const countResult = await db.query(countQuery, countParams);
      console.log(
        "✅ Count query completed, total:",
        countResult[0]?.total || 0
      );

      const totalComments = countResult[0]?.total || 0;
      const totalPages = Math.ceil(totalComments / safeLimit);

      console.log("✅ Post comments retrieved:", {
        postId,
        count: comments.length,
        totalComments,
      });

      return {
        comments,
        pagination: {
          currentPage: safePage,
          totalPages,
          totalComments,
          limit: safeLimit,
          hasNextPage: safePage < totalPages,
          hasPrevPage: safePage > 1,
        },
      };
    } catch (error) {
      console.error("❌ Get post comments error:", error.message);
      throw error;
    }
  }

  static async getCommentById(commentId) {
    try {
      const query = `
        SELECT 
          c.id,
          c.content,
          c.status,
          c.parentId,
          (SELECT COUNT(*) FROM likes WHERE entityId = c.id AND entityType = 'comment' AND type = 'like') as likesCount,
          (SELECT COUNT(*) FROM likes WHERE entityId = c.id AND entityType = 'comment' AND type = 'dislike') as dislikesCount,
          (SELECT COUNT(*) FROM comments WHERE parentId = c.id) as repliesCount,
          c.createdAt,
          c.updatedAt,
          c.authorId,
          c.postId,
          u.username as authorUsername,
          u.fullName as authorFullName,
          u.avatarUrl as authorAvatar,
          u.role as authorRole
        FROM comments c
        INNER JOIN users u ON c.authorId = u.id
        WHERE c.id = ?
      `;

      const rows = await db.query(query, [commentId]);
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error("❌ Get comment by ID error:", error.message);
      throw error;
    }
  }

  static async createComment(commentData) {
    const { authorId, postId, content, parentId = null } = commentData;
    const commentId = uuidv4();

    try {
      const query = `
        INSERT INTO comments (id, authorId, postId, parentId, content, status, likesCount, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, 'active', 0, NOW(), NOW())
      `;

      await db.query(query, [commentId, authorId, postId, parentId, content]);

      return await this.getCommentById(commentId);
    } catch (error) {
      console.error("❌ Create comment error:", error.message);
      throw error;
    }
  }

  static async updateComment(commentId, updateData) {
    try {
      const { content, status } = updateData;
      const setClauses = [];
      const values = [];

      if (content !== undefined) {
        setClauses.push("content = ?");
        values.push(content);
      }

      if (status !== undefined) {
        setClauses.push("status = ?");
        values.push(status);
      }

      if (setClauses.length === 0) {
        throw new Error("No fields to update");
      }

      setClauses.push("updatedAt = NOW()");
      values.push(commentId);

      const query = `UPDATE comments SET ${setClauses.join(", ")} WHERE id = ?`;
      const result = await db.query(query, values);

      if (result.affectedRows === 0) {
        throw new Error("Comment not found");
      }

      return await this.getCommentById(commentId);
    } catch (error) {
      console.error("❌ Update comment error:", error.message);
      throw error;
    }
  }

  static async deleteComment(commentId) {
    try {
      const comment = await this.getCommentById(commentId);

      if (!comment) {
        throw new Error("Comment not found");
      }

      const query = "DELETE FROM comments WHERE id = ?";
      const result = await db.query(query, [commentId]);

      if (result.affectedRows === 0) {
        throw new Error("Comment not found");
      }

      return comment;
    } catch (error) {
      console.error("❌ Delete comment error:", error.message);
      throw error;
    }
  }

  static async getUserComments(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      status = null,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = options;

    try {
      let dataQuery = `
        SELECT 
          c.id,
          c.content,
          c.status,
          (SELECT COUNT(*) FROM likes WHERE entityId = c.id AND entityType = 'comment' AND type = 'like') as likesCount,
          (SELECT COUNT(*) FROM likes WHERE entityId = c.id AND entityType = 'comment' AND type = 'dislike') as dislikesCount,
          c.createdAt,
          c.updatedAt,
          c.postId,
          p.title as postTitle,
          p.status as postStatus
        FROM comments c
        INNER JOIN posts p ON c.postId = p.id
        WHERE c.authorId = ?
      `;

      let countQuery = `
        SELECT COUNT(*) as total
        FROM comments c
        WHERE c.authorId = ?
      `;

      const baseParams = [userId];
      const countParams = [userId];

      if (status) {
        const statusCondition = ` AND c.status = ?`;
        dataQuery += statusCondition;
        countQuery += statusCondition;
        baseParams.push(status);
        countParams.push(status);
      }

      const allowedSortFields = [
        "createdAt",
        "updatedAt",
        "likesCount",
        "status",
      ];
      const safeSortBy = allowedSortFields.includes(sortBy)
        ? sortBy
        : "createdAt";
      const safeSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase())
        ? sortOrder.toUpperCase()
        : "DESC";

      dataQuery += ` ORDER BY c.${safeSortBy} ${safeSortOrder}`;

      const safeLimit = Math.max(1, parseInt(limit) || 20);
      const safePage = Math.max(1, parseInt(page) || 1);
      const offset = (safePage - 1) * safeLimit;

      dataQuery += ` LIMIT ${safeLimit} OFFSET ${offset}`;

      const comments = await db.query(dataQuery, baseParams);
      const countResult = await db.query(countQuery, countParams);

      const totalComments = countResult[0]?.total || 0;
      const totalPages = Math.ceil(totalComments / safeLimit);

      return {
        comments,
        pagination: {
          currentPage: safePage,
          totalPages,
          totalComments,
          limit: safeLimit,
          hasNextPage: safePage < totalPages,
          hasPrevPage: safePage > 1,
        },
      };
    } catch (error) {
      console.error("❌ Get user comments error:", error.message);
      throw error;
    }
  }

  static async getCommentsStats() {
    try {
      const statsQuery = `
        SELECT 
          COUNT(*) as totalComments,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as activeComments,
          COUNT(CASE WHEN status = 'blocked' THEN 1 END) as blockedComments,
          COUNT(CASE WHEN DATE(createdAt) = CURDATE() THEN 1 END) as todayComments,
          COUNT(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as weekComments,
          AVG(likesCount) as avgLikes
        FROM comments
      `;

      const topAuthorsQuery = `
        SELECT 
          u.id,
          u.username,
          u.fullName,
          COUNT(c.id) as commentsCount,
          AVG(c.likesCount) as avgLikes
        FROM users u
        INNER JOIN comments c ON u.id = c.authorId
        WHERE c.status = 'active'
        GROUP BY u.id, u.username, u.fullName
        ORDER BY commentsCount DESC, avgLikes DESC
        LIMIT 10
      `;

      const topPostsQuery = `
        SELECT 
          p.id,
          p.title,
          COUNT(c.id) as commentsCount
        FROM posts p
        INNER JOIN comments c ON p.id = c.postId
        WHERE c.status = 'active' AND p.status = 'active'
        GROUP BY p.id, p.title
        ORDER BY commentsCount DESC
        LIMIT 10
      `;

      const [stats, topAuthors, topPosts] = await Promise.all([
        db.query(statsQuery),
        db.query(topAuthorsQuery),
        db.query(topPostsQuery),
      ]);

      return {
        overview: stats[0],
        topAuthors,
        topPosts,
      };
    } catch (error) {
      console.error("❌ Get comments statistics error:", error.message);
      throw error;
    }
  }

  static async commentExists(commentId) {
    try {
      const query = "SELECT id FROM comments WHERE id = ?";
      const rows = await db.query(query, [commentId]);
      return rows.length > 0;
    } catch (error) {
      console.error("❌ Check comment exists error:", error.message);
      throw error;
    }
  }

  static async updateLikesCount(commentId, increment = true) {
    try {
      const query = `
        UPDATE comments 
        SET likesCount = likesCount ${increment ? "+" : "-"} 1
        WHERE id = ?
      `;

      await db.query(query, [commentId]);
    } catch (error) {
      console.error("❌ Update comment likes count error:", error.message);
      throw error;
    }
  }
}

export default CommentsModel;
