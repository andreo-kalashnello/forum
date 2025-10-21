import CommentsService from "./Comments.service.js";
import { COMMENTS_MESSAGES } from "./Comments.constants.js";

class CommentsController {
  // GET /api/posts/:id/comments - Получить комментарии поста
  static async getPostComments(req, res) {
    try {
      const { id: postId } = req.params;
      const result = await CommentsService.getPostComments(
        postId,
        req.query,
        req.user
      );

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENTS_RETRIEVED,
        data: {
          comments: result.comments,
          pagination: result.pagination,
        },
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // GET /api/comments/:id - Получить конкретный комментарий
  static async getCommentById(req, res) {
    try {
      const { id: commentId } = req.params;
      const comment = await CommentsService.getCommentById(commentId, req.user);

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENT_RETRIEVED,
        data: comment,
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // POST /api/posts/:id/comments - Создать комментарий к посту
  static async createComment(req, res) {
    try {
      const { id: postId } = req.params;
      const newComment = await CommentsService.createComment(
        postId,
        req.body,
        req.user
      );

      res.status(201).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENT_CREATED,
        data: newComment,
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // PUT /api/comments/:id - Обновить комментарий
  static async updateComment(req, res) {
    try {
      const { id: commentId } = req.params;
      const updatedComment = await CommentsService.updateComment(
        commentId,
        req.body,
        req.user
      );

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENT_UPDATED,
        data: updatedComment,
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // DELETE /api/comments/:id - Удалить комментарий
  static async deleteComment(req, res) {
    try {
      const { id: commentId } = req.params;
      const deletedComment = await CommentsService.deleteComment(
        commentId,
        req.user
      );

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENT_DELETED,
        data: deletedComment,
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // PATCH /api/comments/:id/status - Обновить статус комментария (только админ)
  static async updateCommentStatus(req, res) {
    try {
      const { id: commentId } = req.params;
      const { status } = req.body;

      const updatedComment = await CommentsService.updateComment(
        commentId,
        { status },
        req.user
      );

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENT_STATUS_UPDATED,
        data: updatedComment,
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // GET /api/users/:id/comments - Получить комментарии пользователя
  static async getUserComments(req, res) {
    try {
      const { id: userId } = req.params;
      const result = await CommentsService.getUserComments(
        userId,
        req.query,
        req.user
      );

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.COMMENTS_RETRIEVED,
        data: {
          comments: result.comments,
          pagination: result.pagination,
        },
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }

  // GET /api/comments/stats - Получить статистику комментариев (только админ)
  static async getCommentsStats(req, res) {
    try {
      const stats = await CommentsService.getCommentsStats(req.user);

      res.status(200).json({
        success: true,
        message: COMMENTS_MESSAGES.STATS_RETRIEVED,
        data: stats,
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || "Internal server error",
      });
    }
  }
}

export default CommentsController;
