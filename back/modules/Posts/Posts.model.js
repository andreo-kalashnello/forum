import db from '../../db/database.js';
import { v4 as uuidv4 } from 'uuid';

class PostsModel {
  // Получить все посты с фильтрацией и пагинацией
  static async getAllPosts(options = {}) {
    const {
      page = 1,
      limit = 10,
      status = null,
      authorId = null,
      categoryId = null,
      search = null,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = options;

    // Валидация параметров
    const validPage = Math.max(1, parseInt(page) || 1);
    const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const validOffset = (validPage - 1) * validLimit;

    // Валидация сортировки
    const allowedSortFields = ['title', 'createdAt', 'updatedAt', 'status', 'authorId'];
    const validSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const validSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    // Построение WHERE условий
    const conditions = [];
    let params = [];

    if (status && ['active', 'inactive', 'blocked'].includes(status)) {
      conditions.push('p.status = ?');
      params.push(status);
    }

    if (authorId) {
      conditions.push('p.authorId = ?');
      params.push(authorId);
    }

    if (categoryId) {
      conditions.push('pc.categoryId = ?');
      params.push(categoryId);
    }

    if (search && search.trim().length > 0) {
      conditions.push('(p.title LIKE ? OR p.content LIKE ? OR u.username LIKE ?)');
      const searchTerm = `%${search.trim()}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause = conditions.length > 0 ? ' WHERE ' + conditions.join(' AND ') : '';

    // Основной запрос с JOIN для получения автора и счетчиков
    const dataQuery = `
      SELECT DISTINCT
        p.id, p.title, p.content, p.images, p.status, p.createdAt, p.updatedAt,
        p.authorId,
        u.username as authorUsername,
        u.fullName as authorFullName,
        u.avatarUrl as authorAvatar,
        (SELECT COUNT(*) FROM likes WHERE entityId = p.id AND entityType = 'post' AND type = 'like') as likesCount,
        (SELECT COUNT(*) FROM likes WHERE entityId = p.id AND entityType = 'post' AND type = 'dislike') as dislikesCount,
        (SELECT COUNT(*) FROM comments WHERE postId = p.id) as commentsCount
      FROM posts p
      INNER JOIN users u ON p.authorId = u.id
      ${categoryId ? 'INNER JOIN post_categories pc ON p.id = pc.postId' : ''}
      ${whereClause}
      ORDER BY p.${validSortBy} ${validSortOrder}
      LIMIT ${validLimit} OFFSET ${validOffset}
    `;

    // Запрос для подсчета общего количества
    const countQuery = `
      SELECT COUNT(DISTINCT p.id) as total
      FROM posts p
      INNER JOIN users u ON p.authorId = u.id
      ${categoryId ? 'INNER JOIN post_categories pc ON p.id = pc.postId' : ''}
      ${whereClause}
    `;

    try {
      const [rows, countRows] = await Promise.all([
        db.query(dataQuery, params),
        db.query(countQuery, params)
      ]);

      const total = countRows[0].total;

      // Получаем категории для каждого поста
      const postsWithCategories = await this.addCategoriesToPosts(rows);

      return {
        posts: postsWithCategories,
        pagination: {
          currentPage: validPage,
          totalPages: Math.ceil(total / validLimit),
          totalPosts: total,
          limit: validLimit
        }
      };
    } catch (error) {
      console.error('Error in getAllPosts:', error);
      throw error;
    }
  }

  // Получить пост по ID
  static async getPostById(postId) {
    const query = `
      SELECT 
        p.id, p.title, p.content, p.images, p.status, p.createdAt, p.updatedAt,
        p.authorId,
        u.username as authorUsername,
        u.fullName as authorFullName,
        u.avatarUrl as authorAvatar,
        (SELECT COUNT(*) FROM likes WHERE entityId = p.id AND entityType = 'post' AND type = 'like') as likesCount,
        (SELECT COUNT(*) FROM likes WHERE entityId = p.id AND entityType = 'post' AND type = 'dislike') as dislikesCount,
        (SELECT COUNT(*) FROM comments WHERE postId = p.id) as commentsCount
      FROM posts p
      INNER JOIN users u ON p.authorId = u.id
      WHERE p.id = ?
    `;

    const rows = await db.query(query, [postId]);
    
    if (rows.length === 0) {
      return null;
    }

    const post = rows[0];
    
    // Добавляем категории к посту
    const postsWithCategories = await this.addCategoriesToPosts([post]);
    return postsWithCategories[0];
  }

  // Создать новый пост
  static async createPost(postData) {
    const postId = uuidv4();
    const { authorId, title, content, images = null, status = 'active' } = postData;

    const query = `
      INSERT INTO posts (id, authorId, title, content, images, status, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
    `;

    const imagesJson = images ? JSON.stringify(images) : null;

    await db.query(query, [postId, authorId, title, content, imagesJson, status]);

    return await this.getPostById(postId);
  }

  // Обновить пост
  static async updatePost(postId, updateData) {
    const allowedFields = ['title', 'content', 'images'];
    const fieldsToUpdate = [];
    const values = [];

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        fieldsToUpdate.push(`${key} = ?`);
        if (key === 'images') {
          values.push(value ? JSON.stringify(value) : null);
        } else {
          values.push(value);
        }
      }
    }

    if (fieldsToUpdate.length === 0) {
      throw new Error('No valid fields to update');
    }

    fieldsToUpdate.push('updatedAt = NOW()');
    values.push(postId);

    const query = `
      UPDATE posts 
      SET ${fieldsToUpdate.join(', ')}
      WHERE id = ?
    `;

    const result = await db.query(query, values);
    
    if (result.affectedRows === 0) {
      throw new Error('Post not found');
    }

    return await this.getPostById(postId);
  }

  // Обновить статус поста (только админ)
  static async updatePostStatus(postId, status) {
    const query = `
      UPDATE posts 
      SET status = ?, updatedAt = NOW()
      WHERE id = ?
    `;

    const result = await db.query(query, [status, postId]);
    
    if (result.affectedRows === 0) {
      throw new Error('Post not found');
    }

    return await this.getPostById(postId);
  }

  // Удалить пост
  static async deletePost(postId) {
    // Сначала получаем пост для возврата данных
    const post = await this.getPostById(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Удаляем связи с категориями (CASCADE должен это делать автоматически)
    await db.query('DELETE FROM post_categories WHERE postId = ?', [postId]);

    // Удаляем сам пост
    const result = await db.query('DELETE FROM posts WHERE id = ?', [postId]);
    
    if (result.affectedRows === 0) {
      throw new Error('Failed to delete post');
    }

    return post;
  }

  // Добавить категории к постам
  static async addCategoriesToPosts(posts) {
    if (!posts || posts.length === 0) {
      return posts;
    }

    const postIds = posts.map(post => post.id);
    const placeholders = postIds.map(() => '?').join(',');

    const categoriesQuery = `
      SELECT 
        pc.postId,
        c.id as categoryId,
        c.title as categoryTitle,
        c.description as categoryDescription
      FROM post_categories pc
      INNER JOIN categories c ON pc.categoryId = c.id
      WHERE pc.postId IN (${placeholders})
    `;

    const categoryRows = await db.query(categoriesQuery, postIds);

    // Группируем категории по постам
    const categoriesByPost = {};
    categoryRows.forEach(row => {
      if (!categoriesByPost[row.postId]) {
        categoriesByPost[row.postId] = [];
      }
      categoriesByPost[row.postId].push({
        id: row.categoryId,
        title: row.categoryTitle,
        description: row.categoryDescription
      });
    });

    // Добавляем категории к каждому посту
    return posts.map(post => ({
      ...post,
      images: post.images ? JSON.parse(post.images) : [],
      categories: categoriesByPost[post.id] || [],
      author: {
        id: post.authorId,
        username: post.authorUsername,
        fullName: post.authorFullName,
        avatarUrl: post.authorAvatarUrl
      }
    }));
  }

  // Добавить категории к посту
  static async addCategoriesToPost(postId, categoryIds) {
    if (!categoryIds || categoryIds.length === 0) {
      return;
    }

    // Сначала удаляем старые связи
    await db.query('DELETE FROM post_categories WHERE postId = ?', [postId]);

    // Добавляем новые связи
    const values = categoryIds.map(categoryId => [postId, categoryId]);
    const placeholders = values.map(() => '(?, ?)').join(',');

    const query = `INSERT INTO post_categories (postId, categoryId) VALUES ${placeholders}`;
    const flatValues = values.flat();

    await db.query(query, flatValues);
  }

  // Получить посты по автору
  static async getPostsByAuthor(authorId, options = {}) {
    return await this.getAllPosts({ ...options, authorId });
  }

  // Получить посты по категории
  static async getPostsByCategory(categoryId, options = {}) {
    return await this.getAllPosts({ ...options, categoryId });
  }

  // Поиск постов
  static async searchPosts(searchTerm, options = {}) {
    return await this.getAllPosts({ ...options, search: searchTerm });
  }

  // Получить статистику постов (для админов)
  static async getPostsStats() {
    const statsQuery = `
      SELECT 
        COUNT(*) as totalPosts,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as activePosts,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactivePosts,
        COUNT(CASE WHEN status = 'blocked' THEN 1 END) as blockedPosts,
        COUNT(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 END) as postsThisWeek,
        COUNT(CASE WHEN createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as postsThisMonth
      FROM posts
    `;

    const rows = await db.query(statsQuery);
    return rows[0];
  }
}

export default PostsModel;
