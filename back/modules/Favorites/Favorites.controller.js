/**
 * Контроллер Favorites - обработчики HTTP запросов
 */

import { FavoritesService } from "./Favorites.service.js";
import { FAVORITES_MESSAGES } from "./Favorites.constants.js";

export class FavoritesController {
  /**
   * POST /api/posts/:id/favorite - Добавить/убрать пост из избранного
   */
  static async togglePostFavorite(req, res) {
    try {
      const { id: postId } = req.params;
      const { userId } = req.user;

      const result = await FavoritesService.toggleFavorite(userId, postId);

      return res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      console.error("Toggle favorite error:", error);
      console.error("Toggle error details:", {
        message: error.message,
        stack: error.stack,
        status: error.status,
      });
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.FAVORITE_OPERATION_FAILED,
      });
    }
  }

  /**
   * GET /api/users/:id/favorites - Получить избранные посты пользователя
   */
  static async getUserFavorites(req, res) {
    try {
      const { id: userId } = req.params;
      const { userId: requestUserId, role: userRole } = req.user;

      // Параметры запроса
      const options = {
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        postStatus: req.query.postStatus,
        dateRange: req.query.dateRange,
      };

      const result = await FavoritesService.getUserFavorites(
        userId,
        requestUserId,
        userRole,
        options
      );

      return res.status(200).json({
        success: true,
        message: FAVORITES_MESSAGES.FAVORITES_RETRIEVED,
        data: result,
      });
    } catch (error) {
      console.error("Get user favorites error:", error);
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }

  /**
   * GET /api/users/me/favorites - Получить мои избранные посты
   */
  static async getMyFavorites(req, res) {
    try {
      const { userId, role } = req.user;

      const options = {
        page: req.query.page,
        limit: req.query.limit,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
        postStatus: req.query.postStatus,
        dateRange: req.query.dateRange,
      };

      const result = await FavoritesService.getUserFavorites(
        userId,
        userId,
        role,
        options
      );

      return res.status(200).json({
        success: true,
        message: FAVORITES_MESSAGES.FAVORITES_RETRIEVED,
        data: result,
      });
    } catch (error) {
      console.error("Get my favorites error:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        status: error.status,
      });
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }

  /**
   * GET /api/posts/:id/favorites - Получить пользователей, добавивших пост в избранное
   */
  static async getPostFavorites(req, res) {
    try {
      const { id: postId } = req.params;

      const options = {
        page: req.query.page,
        limit: req.query.limit,
      };

      const result = await FavoritesService.getPostFavorites(postId, options);

      return res.status(200).json({
        success: true,
        message: FAVORITES_MESSAGES.FAVORITES_RETRIEVED,
        data: result,
      });
    } catch (error) {
      console.error("Get post favorites error:", error);
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }

  /**
   * DELETE /api/users/:id/favorites - Очистить все избранное пользователя
   */
  static async clearUserFavorites(req, res) {
    try {
      const { id: userId } = req.params;
      const { userId: requestUserId, role: userRole } = req.user;

      const result = await FavoritesService.clearUserFavorites(
        userId,
        requestUserId,
        userRole
      );

      return res.status(200).json({
        success: true,
        message: result.message,
        data: { deletedCount: result.deletedCount },
      });
    } catch (error) {
      console.error("Clear favorites error:", error);
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }

  /**
   * DELETE /api/users/me/favorites - Очистить мое избранное
   */
  static async clearMyFavorites(req, res) {
    try {
      const { userId, role } = req.user;

      const result = await FavoritesService.clearUserFavorites(
        userId,
        userId,
        role
      );

      return res.status(200).json({
        success: true,
        message: result.message,
        data: { deletedCount: result.deletedCount },
      });
    } catch (error) {
      console.error("Clear my favorites error:", error);
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }

  /**
   * GET /api/posts/:id/favorite-status - Проверить статус избранного для поста
   */
  static async checkFavoriteStatus(req, res) {
    try {
      const { id: postId } = req.params;
      const { userId } = req.user;

      const isFavorite = await FavoritesService.checkFavoriteStatus(
        userId,
        postId
      );

      return res.status(200).json({
        success: true,
        data: { isFavorite },
      });
    } catch (error) {
      console.error("Check favorite status error:", error);
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }

  /**
   * GET /api/favorites/stats - Получить статистику избранного (только админы)
   */
  static async getFavoritesStats(req, res) {
    try {
      const { role } = req.user;

      const stats = await FavoritesService.getFavoritesStats(role);

      return res.status(200).json({
        success: true,
        message: FAVORITES_MESSAGES.STATS_RETRIEVED,
        data: stats,
      });
    } catch (error) {
      console.error("Get favorites stats error:", error);
      return res.status(error.status || 500).json({
        success: false,
        message: error.message || FAVORITES_MESSAGES.DATABASE_ERROR,
      });
    }
  }
}
