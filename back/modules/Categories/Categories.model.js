import db from "../../db/database.js";
import { v4 as uuidv4 } from "uuid";

class CategoriesModel {
  // Получить все категории
  static async getAllCategories(options = {}) {
    try {
      console.log("🔍 Categories model: getAllCategories called");

      const query = `
        SELECT 
          c.id, 
          c.title, 
          c.description, 
          c.createdAt, 
          c.updatedAt,
          (SELECT COUNT(DISTINCT pc.postId) 
           FROM post_categories pc 
           INNER JOIN posts p ON pc.postId = p.id 
           WHERE pc.categoryId = c.id AND p.status = 'active') as postsCount
        FROM categories c
        ORDER BY c.createdAt DESC
      `;

      console.log("🔍 Executing query:", query);
      const categories = await db.query(query);
      console.log("✅ Query executed, categories:", categories.length);

      return {
        categories,
        pagination: {
          currentPage: 1,
          totalPages: 1,
          totalCategories: categories.length,
          limit: 100,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    } catch (error) {
      console.error("❌ Get all categories error:", error.message);
      throw error;
    }
  }

  // Получить категорию по ID
  static async getCategoryById(categoryId) {
    try {
      const query = `
        SELECT 
          c.id, 
          c.title, 
          c.description, 
          c.createdAt, 
          c.updatedAt,
          (SELECT COUNT(DISTINCT pc.postId) 
           FROM post_categories pc 
           INNER JOIN posts p ON pc.postId = p.id 
           WHERE pc.categoryId = c.id AND p.status = 'active') as postsCount
        FROM categories c
        WHERE c.id = ?
      `;
      const rows = await db.query(query, [categoryId]);

      if (rows.length === 0) {
        return null;
      }

      return rows[0];
    } catch (error) {
      console.error("❌ Get category by ID error:", error.message);
      throw error;
    }
  }

  // Получить категорию по названию
  static async getCategoryByTitle(title) {
    try {
      const query = `
        SELECT 
          c.id, 
          c.title, 
          c.description, 
          c.createdAt, 
          c.updatedAt,
          (SELECT COUNT(DISTINCT pc.postId) 
           FROM post_categories pc 
           INNER JOIN posts p ON pc.postId = p.id 
           WHERE pc.categoryId = c.id AND p.status = 'active') as postsCount
        FROM categories c
        WHERE c.title = ?
      `;
      const rows = await db.query(query, [title]);

      if (rows.length === 0) {
        return null;
      }

      return rows[0];
    } catch (error) {
      console.error("❌ Get category by title error:", error.message);
      throw error;
    }
  }

  // Создать новую категорию
  static async createCategory(categoryData) {
    const { title, description } = categoryData;
    const categoryId = uuidv4();

    try {
      const query = `
        INSERT INTO categories (id, title, description, createdAt, updatedAt)
        VALUES (?, ?, ?, NOW(), NOW())
      `;

      await db.query(query, [categoryId, title, description]);

      // Возвращаем созданную категорию
      return await this.getCategoryById(categoryId);
    } catch (error) {
      console.error("❌ Create category error:", error.message);
      throw error;
    }
  }

  // Обновить категорию
  static async updateCategory(categoryId, updateData) {
    try {
      const { title, description } = updateData;
      const setClauses = [];
      const values = [];

      if (title !== undefined) {
        setClauses.push("title = ?");
        values.push(title);
      }

      if (description !== undefined) {
        setClauses.push("description = ?");
        values.push(description);
      }

      if (setClauses.length === 0) {
        throw new Error("No fields to update");
      }

      setClauses.push("updatedAt = NOW()");
      values.push(categoryId);

      const query = `UPDATE categories SET ${setClauses.join(
        ", "
      )} WHERE id = ?`;
      const result = await db.query(query, values);

      if (result.affectedRows === 0) {
        throw new Error("Category not found");
      }

      return await this.getCategoryById(categoryId);
    } catch (error) {
      console.error("❌ Update category error:", error.message);
      throw error;
    }
  }

  // Удалить категорию
  static async deleteCategory(categoryId) {
    try {
      const category = await this.getCategoryById(categoryId);

      if (!category) {
        throw new Error("Category not found");
      }

      const query = "DELETE FROM categories WHERE id = ?";
      const result = await db.query(query, [categoryId]);

      if (result.affectedRows === 0) {
        throw new Error("Category not found");
      }

      return category;
    } catch (error) {
      console.error("❌ Delete category error:", error.message);
      throw error;
    }
  }

  // Получить посты категории
  static async getCategoryPosts(categoryId, options = {}) {
    try {
      const query = `
        SELECT 
          p.id,
          p.title,
          p.content,
          p.status,
          p.createdAt,
          p.updatedAt,
          p.authorId,
          u.username as authorUsername,
          u.fullName as authorFullName,
          u.avatarUrl as authorAvatar,
          u.role as authorRole,
          (SELECT COUNT(*) FROM likes WHERE entityId = p.id AND entityType = 'post' AND type = 'like') as likesCount,
          (SELECT COUNT(*) FROM likes WHERE entityId = p.id AND entityType = 'post' AND type = 'dislike') as dislikesCount,
          (SELECT COUNT(*) FROM comments c WHERE c.postId = p.id AND c.status = 'active') as commentsCount
        FROM posts p
        INNER JOIN post_categories pc ON p.id = pc.postId
        LEFT JOIN users u ON p.authorId = u.id
        WHERE pc.categoryId = ? AND p.status = 'active'
        ORDER BY p.createdAt DESC
        LIMIT 100
      `;

      const posts = await db.query(query, [categoryId]);

      return {
        posts,
        pagination: {
          currentPage: 1,
          totalPages: 1,
          totalPosts: posts.length,
          limit: 100,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    } catch (error) {
      console.error("❌ Get category posts error:", error.message);
      throw error;
    }
  }
}

export default CategoriesModel;
