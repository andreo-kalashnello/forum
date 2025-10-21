import PostsModel from './Posts.model.js';
import { ValidationUtils } from '../../utils/index.js';
import { 
  POSTS_MESSAGES, 
  POST_STATUS, 
  USER_ROLES, 
  POST_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_POST_FIELDS
} from './Posts.constants.js';

class PostsService {
  // Получить все посты с фильтрацией
  static async getAllPosts(queryParams, currentUser) {
    try {
      console.log('📋 Getting posts list:', { 
        by: currentUser?.username || 'anonymous', 
        query: queryParams 
      });

      // Валидация и подготовка параметров
      const validatedParams = this.validateAndPrepareQueryParams(queryParams);
      
      // Если пользователь не админ, показываем только активные посты + свои
      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        // Обычный пользователь или анонимный видит только активные посты
        if (!validatedParams.authorId) {
          validatedParams.status = POST_STATUS.ACTIVE;
        }
      }

      const result = await PostsModel.getAllPosts(validatedParams);
      
      console.log('✅ Posts list retrieved:', { 
        count: result.posts.length,
        totalPosts: result.pagination.totalPosts 
      });
      
      return result;
    } catch (error) {
      console.error('❌ Get posts list error:', error.message);
      throw error;
    }
  }

  // Получить конкретный пост
  static async getPostById(postId, currentUser) {
    try {
      console.log('📄 Getting post by ID:', { postId, by: currentUser?.username || 'anonymous' });

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error(POSTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      const post = await PostsModel.getPostById(postId);
      
      if (!post) {
        const error = new Error(POSTS_MESSAGES.POST_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      // Проверяем права доступа
      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        // Неавторизованный пользователь или обычный пользователь может видеть только:
        // 1. Активные посты
        // 2. Свои посты в любом статусе (если авторизован)
        if ((!currentUser || post.authorId !== currentUser.userId) && post.status !== POST_STATUS.ACTIVE) {
          const error = new Error(POSTS_MESSAGES.POST_NOT_FOUND);
          error.status = 404;
          throw error;
        }
      }

      console.log('✅ Post retrieved:', { postId, title: post.title });
      return post;
    } catch (error) {
      console.error('❌ Get post error:', error.message);
      throw error;
    }
  }

  // Создать новый пост
  static async createPost(postData, currentUser) {
    try {
      console.log('📝 Creating new post:', { 
        by: currentUser.username,
        title: postData.title 
      });

      // Валидация данных поста
      const validatedData = await this.validatePostData(postData);
      
      // Добавляем ID автора
      validatedData.authorId = currentUser.userId;
      
      // Для обычных пользователей пост создается как активный
      // Для админов можно указать статус
      if (currentUser.role !== USER_ROLES.ADMIN) {
        validatedData.status = POST_STATUS.ACTIVE;
      }

      const newPost = await PostsModel.createPost(validatedData);
      
      // Добавляем категории если указаны
      if (postData.categoryIds && postData.categoryIds.length > 0) {
        await PostsModel.addCategoriesToPost(newPost.id, postData.categoryIds);
        // Перезагружаем пост с категориями
        const postWithCategories = await PostsModel.getPostById(newPost.id);
        
        console.log('✅ Post created with categories:', { 
          postId: newPost.id, 
          title: newPost.title,
          categories: postWithCategories.categories.length
        });
        
        return postWithCategories;
      }

      console.log('✅ Post created:', { postId: newPost.id, title: newPost.title });
      return newPost;
    } catch (error) {
      console.error('❌ Create post error:', error.message);
      throw error;
    }
  }

  // Обновить пост
  static async updatePost(postId, updateData, currentUser) {
    try {
      console.log('✏️ Updating post:', { 
        postId, 
        by: currentUser.username,
        fields: Object.keys(updateData)
      });

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error(POSTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      const post = await PostsModel.getPostById(postId);
      
      if (!post) {
        const error = new Error(POSTS_MESSAGES.POST_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      // Проверяем права доступа
      if (currentUser.role !== USER_ROLES.ADMIN && post.authorId !== currentUser.userId) {
        const error = new Error(POSTS_MESSAGES.CANNOT_EDIT_POST);
        error.status = 403;
        throw error;
      }

      // Валидация обновляемых данных
      const validatedData = await this.validateUpdateData(updateData);

      const updatedPost = await PostsModel.updatePost(postId, validatedData);
      
      // Обновляем категории если указаны
      if (updateData.categoryIds !== undefined) {
        await PostsModel.addCategoriesToPost(postId, updateData.categoryIds || []);
        // Перезагружаем пост с категориями
        const postWithCategories = await PostsModel.getPostById(postId);
        
        console.log('✅ Post updated with categories:', { 
          postId, 
          title: updatedPost.title,
          categories: postWithCategories.categories.length
        });
        
        return postWithCategories;
      }

      console.log('✅ Post updated:', { postId, title: updatedPost.title });
      return updatedPost;
    } catch (error) {
      console.error('❌ Update post error:', error.message);
      throw error;
    }
  }

  // Обновить статус поста (только админ)
  static async updatePostStatus(postId, status, currentUser) {
    try {
      console.log('🔄 Updating post status:', { 
        postId, 
        status, 
        by: currentUser.username 
      });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(POSTS_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error(POSTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      if (!Object.values(POST_STATUS).includes(status)) {
        const error = new Error(POSTS_MESSAGES.INVALID_STATUS);
        error.status = 400;
        throw error;
      }

      const post = await PostsModel.getPostById(postId);
      
      if (!post) {
        const error = new Error(POSTS_MESSAGES.POST_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const updatedPost = await PostsModel.updatePostStatus(postId, status);
      
      console.log('✅ Post status updated:', { 
        postId, 
        oldStatus: post.status, 
        newStatus: status 
      });
      
      return updatedPost;
    } catch (error) {
      console.error('❌ Update post status error:', error.message);
      throw error;
    }
  }

  // Удалить пост
  static async deletePost(postId, currentUser) {
    try {
      console.log('🗑️ Deleting post:', { postId, by: currentUser.username });

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error(POSTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      const post = await PostsModel.getPostById(postId);
      
      if (!post) {
        const error = new Error(POSTS_MESSAGES.POST_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      // Проверяем права доступа
      if (currentUser.role !== USER_ROLES.ADMIN && post.authorId !== currentUser.userId) {
        const error = new Error(POSTS_MESSAGES.CANNOT_DELETE_POST);
        error.status = 403;
        throw error;
      }

      const deletedPost = await PostsModel.deletePost(postId);
      
      console.log('✅ Post deleted:', { postId, title: deletedPost.title });
      return deletedPost;
    } catch (error) {
      console.error('❌ Delete post error:', error.message);
      throw error;
    }
  }

  // Получить посты пользователя
  static async getUserPosts(userId, queryParams, currentUser) {
    try {
      console.log('👤 Getting user posts:', { userId, by: currentUser?.username || 'anonymous' });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(POSTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      const validatedParams = this.validateAndPrepareQueryParams(queryParams);
      validatedParams.authorId = userId;

      // Если пользователь смотрит не свои посты и не админ - только активные
      if ((!currentUser || currentUser.userId !== userId) && (!currentUser || currentUser.role !== USER_ROLES.ADMIN)) {
        validatedParams.status = POST_STATUS.ACTIVE;
      }

      const result = await PostsModel.getPostsByAuthor(userId, validatedParams);
      
      console.log('✅ User posts retrieved:', { 
        userId, 
        count: result.posts.length 
      });
      
      return result;
    } catch (error) {
      console.error('❌ Get user posts error:', error.message);
      throw error;
    }
  }

  // Поиск постов
  static async searchPosts(searchTerm, queryParams, currentUser) {
    try {
      console.log('🔍 Searching posts:', { 
        searchTerm, 
        by: currentUser?.username || 'anonymous' 
      });

      if (!searchTerm || searchTerm.trim().length < 3) {
        const error = new Error('Search term must be at least 3 characters long');
        error.status = 400;
        throw error;
      }

      const validatedParams = this.validateAndPrepareQueryParams(queryParams);
      validatedParams.search = ValidationUtils.sanitizeString(searchTerm.trim());

      // Если пользователь не админ, показываем только активные посты
      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        validatedParams.status = POST_STATUS.ACTIVE;
      }

      const result = await PostsModel.searchPosts(searchTerm, validatedParams);
      
      console.log('✅ Posts search completed:', { 
        searchTerm, 
        found: result.posts.length 
      });
      
      return result;
    } catch (error) {
      console.error('❌ Search posts error:', error.message);
      throw error;
    }
  }

  // Получить статистику постов (только админ)
  static async getPostsStats(currentUser) {
    try {
      console.log('📊 Getting posts statistics:', { by: currentUser.username });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(POSTS_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      const stats = await PostsModel.getPostsStats();
      
      console.log('✅ Posts statistics retrieved:', stats);
      return stats;
    } catch (error) {
      console.error('❌ Get posts statistics error:', error.message);
      throw error;
    }
  }

  // Валидация данных поста
  static async validatePostData(postData) {
    const validatedData = {};

    // Валидация заголовка
    if (!postData.title || typeof postData.title !== 'string') {
      const error = new Error(POSTS_MESSAGES.INVALID_TITLE);
      error.status = 400;
      throw error;
    }

    const title = postData.title.trim();
    if (title.length < POST_VALIDATION.TITLE.MIN_LENGTH || 
        title.length > POST_VALIDATION.TITLE.MAX_LENGTH) {
      const error = new Error(POSTS_MESSAGES.INVALID_TITLE);
      error.status = 400;
      throw error;
    }

    validatedData.title = ValidationUtils.sanitizeString(title);

    // Валидация контента
    if (!postData.content || typeof postData.content !== 'string') {
      const error = new Error(POSTS_MESSAGES.INVALID_CONTENT);
      error.status = 400;
      throw error;
    }

    const content = postData.content.trim();
    if (content.length < POST_VALIDATION.CONTENT.MIN_LENGTH || 
        content.length > POST_VALIDATION.CONTENT.MAX_LENGTH) {
      const error = new Error(POSTS_MESSAGES.INVALID_CONTENT);
      error.status = 400;
      throw error;
    }

    validatedData.content = ValidationUtils.sanitizeString(content);

    // Валидация изображений
    if (postData.images) {
      if (!Array.isArray(postData.images)) {
        const error = new Error('Images must be an array');
        error.status = 400;
        throw error;
      }

      if (postData.images.length > POST_VALIDATION.IMAGES.MAX_COUNT) {
        const error = new Error(POSTS_MESSAGES.TOO_MANY_IMAGES);
        error.status = 400;
        throw error;
      }

      validatedData.images = postData.images.map(img => ValidationUtils.sanitizeString(img));
    }

    // Валидация статуса
    if (postData.status && !Object.values(POST_STATUS).includes(postData.status)) {
      const error = new Error(POSTS_MESSAGES.INVALID_STATUS);
      error.status = 400;
      throw error;
    }

    if (postData.status) {
      validatedData.status = postData.status;
    }

    return validatedData;
  }

  // Валидация данных для обновления
  static async validateUpdateData(updateData) {
    const validatedData = {};

    if (updateData.title !== undefined) {
      if (typeof updateData.title !== 'string') {
        const error = new Error(POSTS_MESSAGES.INVALID_TITLE);
        error.status = 400;
        throw error;
      }

      const title = updateData.title.trim();
      if (title.length < POST_VALIDATION.TITLE.MIN_LENGTH || 
          title.length > POST_VALIDATION.TITLE.MAX_LENGTH) {
        const error = new Error(POSTS_MESSAGES.INVALID_TITLE);
        error.status = 400;
        throw error;
      }

      validatedData.title = ValidationUtils.sanitizeString(title);
    }

    if (updateData.content !== undefined) {
      if (typeof updateData.content !== 'string') {
        const error = new Error(POSTS_MESSAGES.INVALID_CONTENT);
        error.status = 400;
        throw error;
      }

      const content = updateData.content.trim();
      if (content.length < POST_VALIDATION.CONTENT.MIN_LENGTH || 
          content.length > POST_VALIDATION.CONTENT.MAX_LENGTH) {
        const error = new Error(POSTS_MESSAGES.INVALID_CONTENT);
        error.status = 400;
        throw error;
      }

      validatedData.content = ValidationUtils.sanitizeString(content);
    }

    if (updateData.images !== undefined) {
      if (updateData.images !== null && !Array.isArray(updateData.images)) {
        const error = new Error('Images must be an array or null');
        error.status = 400;
        throw error;
      }

      if (updateData.images && updateData.images.length > POST_VALIDATION.IMAGES.MAX_COUNT) {
        const error = new Error(POSTS_MESSAGES.TOO_MANY_IMAGES);
        error.status = 400;
        throw error;
      }

      validatedData.images = updateData.images ? 
        updateData.images.map(img => ValidationUtils.sanitizeString(img)) : 
        null;
    }

    return validatedData;
  }

  // Валидация и подготовка параметров запроса
  static validateAndPrepareQueryParams(queryParams) {
    const {
      page = PAGINATION_DEFAULTS.PAGE,
      limit = PAGINATION_DEFAULTS.LIMIT,
      status,
      authorId,
      categoryId,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = queryParams;

    // Валидация пагинации
    const validatedPage = Math.max(1, parseInt(page) || 1);
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

    // Валидация сортировки
    const validatedSortBy = SORTABLE_POST_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
    const validatedSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) 
      ? sortOrder.toUpperCase() 
      : 'DESC';

    return {
      page: validatedPage,
      limit: validatedLimit,
      status: status && Object.values(POST_STATUS).includes(status) ? status : null,
      authorId: authorId && ValidationUtils.isValidUUID(authorId) ? authorId : null,
      categoryId: categoryId && ValidationUtils.isValidUUID(categoryId) ? categoryId : null,
      search: search ? ValidationUtils.sanitizeString(search.trim()) : null,
      sortBy: validatedSortBy,
      sortOrder: validatedSortOrder
    };
  }
}

export default PostsService;
