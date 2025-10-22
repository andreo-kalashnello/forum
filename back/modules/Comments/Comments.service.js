import CommentsModel from "./Comments.model.js";
import PostsModel from "../Posts/Posts.model.js";
import {
  COMMENTS_MESSAGES,
  COMMENT_STATUS,
  COMMENT_VALIDATION,
  SORTABLE_COMMENT_FIELDS,
  PAGINATION_DEFAULTS,
  USER_ROLES,
} from "./Comments.constants.js";
import { POST_STATUS } from "../Posts/Posts.constants.js";
import ValidationUtils from "../../utils/validation.js";

class CommentsService {
  static async getPostComments(postId, queryParams, currentUser) {
    try {
      console.log("💬 Getting post comments:", {
        postId,
        by: currentUser?.username || "anonymous",
        query: queryParams,
      });

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error(COMMENTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      const post = await PostsModel.getPostById(postId);
      if (!post) {
        const error = new Error(COMMENTS_MESSAGES.POST_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        if (
          (!currentUser || post.authorId !== currentUser.userId) &&
          post.status !== POST_STATUS.ACTIVE
        ) {
          const error = new Error(COMMENTS_MESSAGES.POST_NOT_FOUND);
          error.status = 404;
          throw error;
        }
      }

      const validatedParams = this.validateAndPrepareQueryParams(queryParams);

      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        validatedParams.status = COMMENT_STATUS.ACTIVE;
      }

      const result = await CommentsModel.getPostComments(
        postId,
        validatedParams
      );

      const commentTree = this.buildCommentTree(result.comments);

      console.log("✅ Post comments retrieved:", {
        postId,
        count: result.comments.length,
        totalComments: result.pagination.totalComments,
      });

      return {
        comments: commentTree,
        pagination: result.pagination,
      };
    } catch (error) {
      console.error("❌ Get post comments error:", error.message);
      throw error;
    }
  }

  static async getCommentById(commentId, currentUser) {
    try {
      console.log("💬 Getting comment by ID:", {
        commentId,
        by: currentUser?.username || "anonymous",
      });

      if (!ValidationUtils.isValidUUID(commentId)) {
        const error = new Error(COMMENTS_MESSAGES.INVALID_COMMENT_ID);
        error.status = 400;
        throw error;
      }

      const comment = await CommentsModel.getCommentById(commentId);

      if (!comment) {
        const error = new Error(COMMENTS_MESSAGES.COMMENT_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        if (
          (!currentUser || comment.authorId !== currentUser.userId) &&
          comment.status !== COMMENT_STATUS.ACTIVE
        ) {
          const error = new Error(COMMENTS_MESSAGES.COMMENT_NOT_FOUND);
          error.status = 404;
          throw error;
        }
      }

      console.log("✅ Comment retrieved:", {
        commentId,
        content: comment.content.substring(0, 50) + "...",
      });
      return comment;
    } catch (error) {
      console.error("❌ Get comment error:", error.message);
      throw error;
    }
  }

  static async createComment(postId, commentData, currentUser) {
    try {
      console.log("💬 Creating new comment:", {
        postId,
        by: currentUser.username,
        contentLength: commentData.content?.length || 0,
      });

      if (!currentUser) {
        const error = new Error(COMMENTS_MESSAGES.AUTH_REQUIRED);
        error.status = 401;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error(COMMENTS_MESSAGES.INVALID_POST_ID);
        error.status = 400;
        throw error;
      }

      const post = await PostsModel.getPostById(postId);
      if (!post) {
        const error = new Error(COMMENTS_MESSAGES.POST_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      if (post.status !== POST_STATUS.ACTIVE) {
        const error = new Error(COMMENTS_MESSAGES.INACTIVE_POST);
        error.status = 403;
        throw error;
      }

      const validatedData = await this.validateCommentData(commentData);

      let parentId = null;
      if (commentData.parentId) {
        if (!ValidationUtils.isValidUUID(commentData.parentId)) {
          const error = new Error(COMMENTS_MESSAGES.INVALID_COMMENT_ID);
          error.status = 400;
          throw error;
        }

        const parentComment = await CommentsModel.getCommentById(commentData.parentId);
        if (!parentComment) {
          const error = new Error('Parent comment not found');
          error.status = 404;
          throw error;
        }

        if (parentComment.postId !== postId) {
          const error = new Error('Parent comment belongs to different post');
          error.status = 400;
          throw error;
        }

        parentId = commentData.parentId;
      }

      const newComment = await CommentsModel.createComment({
        authorId: currentUser.userId,
        postId,
        parentId,
        content: validatedData.content,
      });

      console.log("✅ Comment created:", {
        commentId: newComment.id,
        postId,
        author: currentUser.username,
      });

      return newComment;
    } catch (error) {
      console.error("❌ Create comment error:", error.message);
      throw error;
    }
  }

  static async updateComment(commentId, updateData, currentUser) {
    try {
      console.log("💬 Updating comment:", {
        commentId,
        by: currentUser.username,
        fields: Object.keys(updateData),
      });

      if (!currentUser) {
        const error = new Error(COMMENTS_MESSAGES.AUTH_REQUIRED);
        error.status = 401;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(commentId)) {
        const error = new Error(COMMENTS_MESSAGES.INVALID_COMMENT_ID);
        error.status = 400;
        throw error;
      }

      const comment = await CommentsModel.getCommentById(commentId);
      if (!comment) {
        const error = new Error(COMMENTS_MESSAGES.COMMENT_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const isAuthor = comment.authorId === currentUser.userId;
      const isAdmin = currentUser.role === USER_ROLES.ADMIN;

      if (!isAuthor && !isAdmin) {
        const error = new Error(COMMENTS_MESSAGES.ADMIN_OR_AUTHOR_ONLY);
        error.status = 403;
        throw error;
      }

      const validatedData = {};

      if (updateData.content !== undefined) {
        if (!isAuthor) {
          const error = new Error(COMMENTS_MESSAGES.AUTHOR_ONLY);
          error.status = 403;
          throw error;
        }
        validatedData.content = await this.validateCommentContent(
          updateData.content
        );
      }

      if (updateData.status !== undefined) {
        if (!isAdmin) {
          const error = new Error(COMMENTS_MESSAGES.ADMIN_ONLY);
          error.status = 403;
          throw error;
        }
        validatedData.status = await this.validateCommentStatus(
          updateData.status
        );
      }

      if (Object.keys(validatedData).length === 0) {
        const error = new Error("No valid fields to update");
        error.status = 400;
        throw error;
      }

      const updatedComment = await CommentsModel.updateComment(
        commentId,
        validatedData
      );

      console.log("✅ Comment updated:", {
        commentId,
        updatedFields: Object.keys(validatedData),
      });

      return updatedComment;
    } catch (error) {
      console.error("❌ Update comment error:", error.message);
      throw error;
    }
  }

  static async deleteComment(commentId, currentUser) {
    try {
      console.log("💬 Deleting comment:", {
        commentId,
        by: currentUser.username,
      });

      if (!currentUser) {
        const error = new Error(COMMENTS_MESSAGES.AUTH_REQUIRED);
        error.status = 401;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(commentId)) {
        const error = new Error(COMMENTS_MESSAGES.INVALID_COMMENT_ID);
        error.status = 400;
        throw error;
      }

      const comment = await CommentsModel.getCommentById(commentId);
      if (!comment) {
        const error = new Error(COMMENTS_MESSAGES.COMMENT_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const isAuthor = comment.authorId === currentUser.userId;
      const isAdmin = currentUser.role === USER_ROLES.ADMIN;

      if (!isAuthor && !isAdmin) {
        const error = new Error(COMMENTS_MESSAGES.ADMIN_OR_AUTHOR_ONLY);
        error.status = 403;
        throw error;
      }

      const deletedComment = await CommentsModel.deleteComment(commentId);

      console.log("✅ Comment deleted:", {
        commentId,
        deletedBy: currentUser.username,
      });

      return deletedComment;
    } catch (error) {
      console.error("❌ Delete comment error:", error.message);
      throw error;
    }
  }

  static async getUserComments(userId, queryParams, currentUser) {
    try {
      console.log("💬 Getting user comments:", {
        userId,
        by: currentUser?.username || "anonymous",
      });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(COMMENTS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      const validatedParams = this.validateAndPrepareQueryParams(queryParams);

      if (
        (!currentUser || currentUser.userId !== userId) &&
        (!currentUser || currentUser.role !== USER_ROLES.ADMIN)
      ) {
        validatedParams.status = COMMENT_STATUS.ACTIVE;
      }

      const result = await CommentsModel.getUserComments(
        userId,
        validatedParams
      );

      console.log("✅ User comments retrieved:", {
        userId,
        count: result.comments.length,
      });

      return result;
    } catch (error) {
      console.error("❌ Get user comments error:", error.message);
      throw error;
    }
  }

  static async getCommentsStats(currentUser) {
    try {
      console.log("💬 Getting comments statistics:", {
        by: currentUser.username,
      });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(COMMENTS_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      const stats = await CommentsModel.getCommentsStats();

      console.log("✅ Comments statistics retrieved");

      return stats;
    } catch (error) {
      console.error("❌ Get comments statistics error:", error.message);
      throw error;
    }
  }

  static validateAndPrepareQueryParams(queryParams) {
    const {
      page = PAGINATION_DEFAULTS.PAGE,
      limit = PAGINATION_DEFAULTS.LIMIT,
      status,
      sortBy = PAGINATION_DEFAULTS.SORT_BY,
      sortOrder = PAGINATION_DEFAULTS.SORT_ORDER,
    } = queryParams;

    const validatedPage = Math.max(1, parseInt(page) || 1);
    const validatedLimit = Math.min(
      COMMENT_VALIDATION.PAGINATION.MAX_LIMIT,
      Math.max(1, parseInt(limit) || PAGINATION_DEFAULTS.LIMIT)
    );

    const validatedSortBy = SORTABLE_COMMENT_FIELDS.includes(sortBy)
      ? sortBy
      : PAGINATION_DEFAULTS.SORT_BY;
    const validatedSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase())
      ? sortOrder.toUpperCase()
      : PAGINATION_DEFAULTS.SORT_ORDER;

    let validatedStatus = null;
    if (status && Object.values(COMMENT_STATUS).includes(status)) {
      validatedStatus = status;
    }

    return {
      page: validatedPage,
      limit: validatedLimit,
      status: validatedStatus,
      sortBy: validatedSortBy,
      sortOrder: validatedSortOrder,
    };
  }

  static async validateCommentData(commentData) {
    const errors = [];

    if (!commentData.content) {
      errors.push(COMMENTS_MESSAGES.CONTENT_REQUIRED);
    } else {
      const content = ValidationUtils.sanitizeString(commentData.content);

      if (content.length < COMMENT_VALIDATION.CONTENT.MIN_LENGTH) {
        errors.push(COMMENTS_MESSAGES.CONTENT_TOO_SHORT);
      }

      if (content.length > COMMENT_VALIDATION.CONTENT.MAX_LENGTH) {
        errors.push(COMMENTS_MESSAGES.CONTENT_TOO_LONG);
      }
    }

    if (errors.length > 0) {
      const error = new Error(errors.join("; "));
      error.status = 400;
      throw error;
    }

    return {
      content: ValidationUtils.sanitizeString(commentData.content),
    };
  }

  static async validateCommentContent(content) {
    if (!content) {
      const error = new Error(COMMENTS_MESSAGES.CONTENT_REQUIRED);
      error.status = 400;
      throw error;
    }

    const sanitized = ValidationUtils.sanitizeString(content);

    if (sanitized.length < COMMENT_VALIDATION.CONTENT.MIN_LENGTH) {
      const error = new Error(COMMENTS_MESSAGES.CONTENT_TOO_SHORT);
      error.status = 400;
      throw error;
    }

    if (sanitized.length > COMMENT_VALIDATION.CONTENT.MAX_LENGTH) {
      const error = new Error(COMMENTS_MESSAGES.CONTENT_TOO_LONG);
      error.status = 400;
      throw error;
    }

    return sanitized;
  }

  static async validateCommentStatus(status) {
    if (!Object.values(COMMENT_STATUS).includes(status)) {
      const error = new Error(COMMENTS_MESSAGES.INVALID_STATUS);
      error.status = 400;
      throw error;
    }

    return status;
  }

  static buildCommentTree(comments) {
    const commentMap = new Map();
    const rootComments = [];

    comments.forEach((comment) => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    comments.forEach((comment) => {
      const commentWithReplies = commentMap.get(comment.id);
      
      if (comment.parentId) {
        const parent = commentMap.get(comment.parentId);
        if (parent) {
          parent.replies.push(commentWithReplies);
        } else {
          rootComments.push(commentWithReplies);
        }
      } else {
        rootComments.push(commentWithReplies);
      }
    });

    return rootComments;
  }
}

export default CommentsService;
