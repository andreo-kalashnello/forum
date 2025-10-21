// Likes Controller - HTTP обработчики
import LikesService from './Likes.service.js';
import { LIKES_MESSAGES } from './Likes.constants.js';

export default class LikesController {

  // POST /api/posts/:id/like - Поставить/убрать лайк посту
  static async togglePostLike(req, res) {
    try {
      const { id: postId } = req.params;
      const { type = 'like' } = req.body;

      const result = await LikesService.toggleLike(postId, 'post', type, req.user);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          action: result.action,
          like: result.like,
          likesCount: result.stats?.totalLikes || 0,
          dislikesCount: result.stats?.totalDislikes || 0
        }
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // POST /api/comments/:id/like - Поставить/убрать лайк комментарию
  static async toggleCommentLike(req, res) {
    try {
      const { id: commentId } = req.params;
      const { type = 'like' } = req.body;

      const result = await LikesService.toggleLike(commentId, 'comment', type, req.user);
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          action: result.action,
          like: result.like,
          likesCount: result.stats?.totalLikes || 0,
          dislikesCount: result.stats?.totalDislikes || 0
        }
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // GET /api/posts/:id/likes - Получить лайки поста
  static async getPostLikes(req, res) {
    try {
      const { id: postId } = req.params;

      const result = await LikesService.getEntityLikes(postId, 'post', req.query, req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.LIKES_RETRIEVED,
        data: result
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // GET /api/comments/:id/likes - Получить лайки комментария
  static async getCommentLikes(req, res) {
    try {
      const { id: commentId } = req.params;

      const result = await LikesService.getEntityLikes(commentId, 'comment', req.query, req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.LIKES_RETRIEVED,
        data: result
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // GET /api/likes/:id - Получить конкретный лайк
  static async getLikeById(req, res) {
    try {
      const { id: likeId } = req.params;

      const like = await LikesService.getLikeById(likeId, req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.LIKE_RETRIEVED,
        data: like
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // DELETE /api/likes/:id - Удалить лайк
  static async deleteLike(req, res) {
    try {
      const { id: likeId } = req.params;

      const deletedLike = await LikesService.deleteLike(likeId, req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.LIKE_REMOVED,
        data: deletedLike
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // GET /api/users/:id/likes - Получить лайки пользователя
  static async getUserLikes(req, res) {
    try {
      const { id: userId } = req.params;

      const result = await LikesService.getUserLikes(userId, req.query, req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.LIKES_RETRIEVED,
        data: result
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // GET /api/likes/stats - Получить статистику лайков (только админ)
  static async getLikesStats(req, res) {
    try {
      const stats = await LikesService.getLikesStats(req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.STATS_RETRIEVED,
        data: stats
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  // GET /api/users/me/likes - Получить мои лайки в формате словаря
  static async getMyLikes(req, res) {
    try {
      const likesMap = await LikesService.getMyLikesMap(req.user);
      
      res.status(200).json({
        success: true,
        message: LIKES_MESSAGES.LIKES_RETRIEVED,
        data: likesMap
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}
