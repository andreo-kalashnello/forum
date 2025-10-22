
import LikesModel from './Likes.model.js';
import PostsModel from '../Posts/Posts.model.js';
import CommentsModel from '../Comments/Comments.model.js';
import ValidationUtils from '../../utils/validation.js';
import {
  LIKES_MESSAGES,
  LIKE_TYPE,
  ENTITY_TYPE,
  USER_ROLES,
  SORTABLE_LIKE_FIELDS,
  PAGINATION_DEFAULTS,
  LIKE_VALIDATION
} from './Likes.constants.js';
import { POST_STATUS } from '../Posts/Posts.constants.js';
import { COMMENT_STATUS } from '../Comments/Comments.constants.js';

export default class LikesService {

  static async toggleLike(entityId, entityType, type, currentUser) {
    try {
      console.log('👍 Toggling like:', { 
        entityId, 
        entityType, 
        type,
        by: currentUser.username 
      });

      if (!ValidationUtils.isValidUUID(entityId)) {
        const error = new Error(
          entityType === ENTITY_TYPE.POST 
            ? LIKES_MESSAGES.INVALID_POST_ID 
            : LIKES_MESSAGES.INVALID_COMMENT_ID
        );
        error.status = 400;
        throw error;
      }

      if (!Object.values(ENTITY_TYPE).includes(entityType)) {
        const error = new Error(LIKES_MESSAGES.INVALID_ENTITY_TYPE);
        error.status = 400;
        throw error;
      }

      if (!Object.values(LIKE_TYPE).includes(type)) {
        const error = new Error(LIKES_MESSAGES.INVALID_LIKE_TYPE);
        error.status = 400;
        throw error;
      }

      let entity;
      if (entityType === ENTITY_TYPE.POST) {
        entity = await PostsModel.getPostById(entityId);
        if (!entity) {
          const error = new Error(LIKES_MESSAGES.POST_NOT_FOUND);
          error.status = 404;
          throw error;
        }

        if (entity.status !== POST_STATUS.ACTIVE && (!currentUser || currentUser.role !== USER_ROLES.ADMIN)) {
          const error = new Error(LIKES_MESSAGES.INACTIVE_POST);
          error.status = 403;
          throw error;
        }

      } else if (entityType === ENTITY_TYPE.COMMENT) {
        entity = await CommentsModel.getCommentById(entityId);
        if (!entity) {
          const error = new Error(LIKES_MESSAGES.COMMENT_NOT_FOUND);
          error.status = 404;
          throw error;
        }

        if (entity.status !== COMMENT_STATUS.ACTIVE && (!currentUser || currentUser.role !== USER_ROLES.ADMIN)) {
          const error = new Error(LIKES_MESSAGES.INACTIVE_COMMENT);
          error.status = 403;
          throw error;
        }
      }

      const result = await LikesModel.addOrUpdateLike({
        authorId: currentUser.userId,
        entityId,
        entityType,
        type
      });

      if (entityType === ENTITY_TYPE.POST) {
        await LikesModel.updatePostLikesCount(entityId);
      } else if (entityType === ENTITY_TYPE.COMMENT) {
        await LikesModel.updateCommentLikesCount(entityId);
      }

      await LikesModel.updateUserRating(entity.authorId);

      const likesStats = await LikesModel.getEntityLikes(entityId, entityType, {
        page: 1,
        limit: 1
      });

      let message;
      switch (result.action) {
        case 'created':
          message = LIKES_MESSAGES.LIKE_ADDED;
          break;
        case 'updated':
          message = LIKES_MESSAGES.LIKE_UPDATED;
          break;
        case 'removed':
          message = LIKES_MESSAGES.LIKE_REMOVED;
          break;
        default:
          message = LIKES_MESSAGES.LIKE_UPDATED;
      }

      console.log('✅ Like toggled successfully:', { 
        action: result.action,
        entityId,
        entityType,
        stats: likesStats.stats
      });
      
      return {
        action: result.action,
        like: result.like || null,
        message,
        stats: likesStats.stats 
      };
    } catch (error) {
      console.error('❌ Toggle like error:', error.message);
      throw error;
    }
  }

  static async getEntityLikes(entityId, entityType, queryParams, currentUser) {
    try {
      console.log('👍 Getting entity likes:', { 
        entityId, 
        entityType,
        by: currentUser?.username || 'anonymous',
        query: queryParams 
      });

      if (!ValidationUtils.isValidUUID(entityId)) {
        const error = new Error(
          entityType === ENTITY_TYPE.POST 
            ? LIKES_MESSAGES.INVALID_POST_ID 
            : LIKES_MESSAGES.INVALID_COMMENT_ID
        );
        error.status = 400;
        throw error;
      }

      if (!Object.values(ENTITY_TYPE).includes(entityType)) {
        const error = new Error(LIKES_MESSAGES.INVALID_ENTITY_TYPE);
        error.status = 400;
        throw error;
      }

      let entity;
      if (entityType === ENTITY_TYPE.POST) {
        entity = await PostsModel.getPostById(entityId);
        if (!entity) {
          const error = new Error(LIKES_MESSAGES.POST_NOT_FOUND);
          error.status = 404;
          throw error;
        }

        if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
          if ((!currentUser || entity.authorId !== currentUser.userId) && entity.status !== POST_STATUS.ACTIVE) {
            const error = new Error(LIKES_MESSAGES.POST_NOT_FOUND);
            error.status = 404;
            throw error;
          }
        }
      } else if (entityType === ENTITY_TYPE.COMMENT) {
        entity = await CommentsModel.getCommentById(entityId);
        if (!entity) {
          const error = new Error(LIKES_MESSAGES.COMMENT_NOT_FOUND);
          error.status = 404;
          throw error;
        }

        if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
          if (entity.status !== COMMENT_STATUS.ACTIVE) {
            const error = new Error(LIKES_MESSAGES.COMMENT_NOT_FOUND);
            error.status = 404;
            throw error;
          }
        }
      }

      const validatedParams = this.validateAndPrepareQueryParams(queryParams);

      const result = await LikesModel.getEntityLikes(entityId, entityType, validatedParams);
      
      if (currentUser) {
        const userLike = await LikesModel.getUserLikeForEntity(currentUser.userId, entityId, entityType);
        result.currentUserLike = userLike;
      }

      console.log('✅ Entity likes retrieved:', { 
        entityId,
        entityType,
        count: result.likes.length,
        totalLikes: result.stats.totalLikes,
        totalDislikes: result.stats.totalDislikes 
      });
      
      return result;
    } catch (error) {
      console.error('❌ Get entity likes error:', error.message);
      throw error;
    }
  }

  static async getLikeById(likeId, currentUser) {
    try {
      console.log('👍 Getting like by ID:', { 
        likeId, 
        by: currentUser?.username || 'anonymous' 
      });

      if (!ValidationUtils.isValidUUID(likeId)) {
        const error = new Error(LIKES_MESSAGES.INVALID_LIKE_ID);
        error.status = 400;
        throw error;
      }

      const like = await LikesModel.getLikeById(likeId);
      
      if (!like) {
        const error = new Error(LIKES_MESSAGES.LIKE_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      console.log('✅ Like retrieved:', { 
        likeId: like.id,
        entityType: like.entityType,
        type: like.type 
      });
      
      return like;
    } catch (error) {
      console.error('❌ Get like by ID error:', error.message);
      throw error;
    }
  }

  static async deleteLike(likeId, currentUser) {
    try {
      console.log('👍 Deleting like:', { 
        likeId, 
        by: currentUser.username 
      });

      if (!ValidationUtils.isValidUUID(likeId)) {
        const error = new Error(LIKES_MESSAGES.INVALID_LIKE_ID);
        error.status = 400;
        throw error;
      }

      const like = await LikesModel.getLikeById(likeId);
      
      if (!like) {
        const error = new Error(LIKES_MESSAGES.LIKE_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const isAdmin = currentUser.role === USER_ROLES.ADMIN;
      const isAuthor = like.authorId === currentUser.userId;

      if (!isAdmin && !isAuthor) {
        const error = new Error(LIKES_MESSAGES.ADMIN_OR_AUTHOR_ONLY);
        error.status = 403;
        throw error;
      }

      const deletedLike = await LikesModel.deleteLike(likeId);

      if (like.entityType === ENTITY_TYPE.POST) {
        await LikesModel.updatePostLikesCount(like.entityId);
      } else if (like.entityType === ENTITY_TYPE.COMMENT) {
        await LikesModel.updateCommentLikesCount(like.entityId);
      }

      let contentAuthorId;
      if (like.entityType === ENTITY_TYPE.POST) {
        const post = await PostsModel.getPostById(like.entityId);
        contentAuthorId = post?.authorId;
      } else if (like.entityType === ENTITY_TYPE.COMMENT) {
        const comment = await CommentsModel.getCommentById(like.entityId);
        contentAuthorId = comment?.authorId;
      }

      if (contentAuthorId) {
        await LikesModel.updateUserRating(contentAuthorId);
      }

      console.log('✅ Like deleted successfully:', { 
        likeId: deletedLike.id 
      });
      
      return deletedLike;
    } catch (error) {
      console.error('❌ Delete like error:', error.message);
      throw error;
    }
  }

  static async getUserLikes(userId, queryParams, currentUser) {
    try {
      console.log('👍 Getting user likes:', { 
        userId,
        by: currentUser?.username || 'anonymous',
        query: queryParams 
      });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(LIKES_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      if ((!currentUser || currentUser.userId !== userId) && (!currentUser || currentUser.role !== USER_ROLES.ADMIN)) {
        const error = new Error(LIKES_MESSAGES.ACCESS_DENIED);
        error.status = 403;
        throw error;
      }

      const validatedParams = this.validateAndPrepareQueryParams(queryParams);

      const result = await LikesModel.getUserLikes(userId, validatedParams);
      
      console.log('✅ User likes retrieved:', { 
        userId,
        count: result.likes.length,
        totalLikes: result.pagination.totalLikes 
      });
      
      return result;
    } catch (error) {
      console.error('❌ Get user likes error:', error.message);
      throw error;
    }
  }

  static async getLikesStats(currentUser) {
    try {
      console.log('👍 Getting likes statistics:', { by: currentUser.username });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(LIKES_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      const stats = await LikesModel.getLikesStats();
      
      console.log('✅ Likes statistics retrieved');
      
      return stats;
    } catch (error) {
      console.error('❌ Get likes statistics error:', error.message);
      throw error;
    }
  }

  static validateAndPrepareQueryParams(queryParams) {
    const {
      page = PAGINATION_DEFAULTS.PAGE,
      limit = PAGINATION_DEFAULTS.LIMIT,
      type,
      entityType,
      sortBy = PAGINATION_DEFAULTS.SORT_BY,
      sortOrder = PAGINATION_DEFAULTS.SORT_ORDER
    } = queryParams;

    const validatedPage = Math.max(1, parseInt(page) || 1);
    const validatedLimit = Math.min(LIKE_VALIDATION.PAGINATION.MAX_LIMIT, Math.max(1, parseInt(limit) || PAGINATION_DEFAULTS.LIMIT));

    const validatedSortBy = SORTABLE_LIKE_FIELDS.includes(sortBy) ? sortBy : PAGINATION_DEFAULTS.SORT_BY;
    const validatedSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) 
      ? sortOrder.toUpperCase() 
      : PAGINATION_DEFAULTS.SORT_ORDER;

    let validatedType = null;
    if (type && Object.values(LIKE_TYPE).includes(type)) {
      validatedType = type;
    }

    let validatedEntityType = null;
    if (entityType && Object.values(ENTITY_TYPE).includes(entityType)) {
      validatedEntityType = entityType;
    }

    return {
      page: validatedPage,
      limit: validatedLimit,
      type: validatedType,
      entityType: validatedEntityType,
      sortBy: validatedSortBy,
      sortOrder: validatedSortOrder
    };
  }

  static async getMyLikesMap(currentUser) {
    try {
      console.log('👍 Getting my likes map:', { by: currentUser.username });

      const result = await LikesModel.getUserLikes(currentUser.userId, {
        page: 1,
        limit: 10000, 
        sortBy: 'createdAt',
        sortOrder: 'DESC'
      });

      const likesMap = {
        posts: {},
        comments: {}
      };

      result.likes.forEach(like => {
        if (like.entityType === 'post') {
          likesMap.posts[like.entityId] = like.type;
        } else if (like.entityType === 'comment') {
          likesMap.comments[like.entityId] = like.type;
        }
      });

      console.log('✅ My likes map retrieved:', {
        postsCount: Object.keys(likesMap.posts).length,
        commentsCount: Object.keys(likesMap.comments).length
      });

      return likesMap;
    } catch (error) {
      console.error('❌ Get my likes map error:', error.message);
      throw error;
    }
  }
}
