/**
 * Сервис Favorites - бизнес-логика модуля избранного
 */

import { FavoritesModel } from "./Favorites.model.js";
import PostsModel from "../Posts/Posts.model.js";
import UsersModel from "../Users/Users.model.js";
import { ValidationUtils } from "../../utils/index.js";
import {
  FAVORITES_MESSAGES,
  FAVORITES_PAGINATION,
  FAVORITES_SORTABLE_FIELDS,
  FAVORITES_SORT_ORDERS,
  FAVORITES_FILTERS,
  AUTH_ROLES,
} from "./Favorites.constants.js";

export class FavoritesService {
  /**
   * Добавить/убрать пост из избранного (toggle)
   */
  static async toggleFavorite(userId, postId) {
    console.log('⭐ Toggling favorite:', { userId, postId });
    
    // Валидация ID
    if (!userId || !ValidationUtils.isValidUUID(userId)) {
      const error = new Error(FAVORITES_MESSAGES.INVALID_USER_ID);
      error.status = 400;
      throw error;
    }

    if (!postId || !ValidationUtils.isValidUUID(postId)) {
      const error = new Error(FAVORITES_MESSAGES.INVALID_POST_ID);
      error.status = 400;
      throw error;
    }

    // Проверяем существование поста
    const post = await PostsModel.getPostById(postId);
    if (!post) {
      const error = new Error(FAVORITES_MESSAGES.POST_NOT_FOUND);
      error.status = 404;
      throw error;
    }

    // Проверяем, что пост активен (можно добавлять в избранное только активные посты)
    if (post.status !== "active") {
      const error = new Error(FAVORITES_MESSAGES.CANNOT_FAVORITE_INACTIVE_POST);
      error.status = 400;
      throw error;
    }

    // Убрали проверку "нельзя добавить свой пост" - позволяем для тестирования
    // if (post.authorId === userId) {
    //   const error = new Error(FAVORITES_MESSAGES.CANNOT_FAVORITE_OWN_POST);
    //   error.status = 400;
    //   throw error;
    // }

    try {
      // Проверяем, есть ли уже в избранном
      const isFavorite = await FavoritesModel.isFavorite(userId, postId);

      if (isFavorite) {
        // Удаляем из избранного
        await FavoritesModel.removeFavorite(userId, postId);
        console.log('✅ Favorite removed:', { userId, postId });
        return {
          action: "removed",
          message: FAVORITES_MESSAGES.FAVORITE_REMOVED,
          isFavorite: false,
        };
      } else {
        // Добавляем в избранное
        const favoriteId = await FavoritesModel.addFavorite(userId, postId);
        console.log('✅ Favorite added:', { userId, postId, favoriteId });
        return {
          action: "added",
          message: FAVORITES_MESSAGES.FAVORITE_ADDED,
          favoriteId,
          isFavorite: true,
        };
      }
    } catch (error) {
      console.error("Favorite toggle error:", error);
      const serviceError = new Error(
        FAVORITES_MESSAGES.FAVORITE_OPERATION_FAILED
      );
      serviceError.status = 500;
      throw serviceError;
    }
  }

  /**
   * Получить избранные посты пользователя
   */
  static async getUserFavorites(userId, requestUserId, userRole, options = {}) {
    console.log('⭐ Getting user favorites:', { userId, requestUserId, userRole, options });
    
    // Валидация ID
    if (!userId || !ValidationUtils.isValidUUID(userId)) {
      const error = new Error(FAVORITES_MESSAGES.INVALID_USER_ID);
      error.status = 400;
      throw error;
    }

    // Проверка прав доступа (пользователь может видеть только свое избранное, админ - любое)
    if (userId !== requestUserId && userRole !== AUTH_ROLES.ADMIN) {
      const error = new Error(FAVORITES_MESSAGES.ACCESS_DENIED);
      error.status = 403;
      throw error;
    }

    // Проверяем существование пользователя
    const user = await UsersModel.getUserById(userId);
    if (!user) {
      const error = new Error(FAVORITES_MESSAGES.USER_NOT_FOUND);
      error.status = 404;
      throw error;
    }

    try {
      // Валидация и нормализация параметров
      const normalizedOptions = this._normalizeOptions(options);

      // Получаем избранные посты
      const favorites = await FavoritesModel.getUserFavorites(
        userId,
        normalizedOptions
      );

      // Получаем общее количество для пагинации
      const totalCount = await FavoritesModel.getUserFavoritesCount(userId, {
        postStatus: normalizedOptions.postStatus,
        dateRange: normalizedOptions.dateRange,
      });

      // Подготавливаем пагинацию
      const pagination = {
        page: normalizedOptions.page,
        limit: normalizedOptions.limit,
        total: totalCount,
        pages: Math.ceil(totalCount / normalizedOptions.limit),
      };

      console.log('✅ User favorites retrieved:', {
        userId,
        favoritesCount: favorites.length,
        totalCount,
        pagination,
        firstFavorite: favorites[0]
      });

      return {
        favorites,
        pagination,
        user: {
          id: user.id,
          username: user.username,
          fullName: user.fullName,
        },
      };
    } catch (error) {
      console.error("Get user favorites error:", error);
      const serviceError = new Error(FAVORITES_MESSAGES.DATABASE_ERROR);
      serviceError.status = 500;
      throw serviceError;
    }
  }

  /**
   * Получить пользователей, добавивших пост в избранное
   */
  static async getPostFavorites(postId, options = {}) {
    // Валидация ID поста
    if (!postId || !ValidationUtils.isValidUUID(postId)) {
      const error = new Error(FAVORITES_MESSAGES.INVALID_POST_ID);
      error.status = 400;
      throw error;
    }

    // Проверяем существование поста
    const post = await PostsModel.getPostById(postId);
    if (!post) {
      const error = new Error(FAVORITES_MESSAGES.POST_NOT_FOUND);
      error.status = 404;
      throw error;
    }

    try {
      const normalizedOptions = this._normalizeOptions(options);

      // Получаем список пользователей
      const favorites = await FavoritesModel.getPostFavorites(
        postId,
        normalizedOptions
      );

      // Получаем общее количество
      const totalCount = await FavoritesModel.getPostFavoritesCount(postId);

      // Пагинация
      const pagination = {
        page: normalizedOptions.page,
        limit: normalizedOptions.limit,
        total: totalCount,
        pages: Math.ceil(totalCount / normalizedOptions.limit),
      };

      return {
        favorites,
        pagination,
        post: {
          id: post.id,
          title: post.title,
          authorId: post.authorId,
        },
      };
    } catch (error) {
      console.error("Get post favorites error:", error);
      const serviceError = new Error(FAVORITES_MESSAGES.DATABASE_ERROR);
      serviceError.status = 500;
      throw serviceError;
    }
  }

  /**
   * Очистить все избранное пользователя
   */
  static async clearUserFavorites(userId, requestUserId, userRole) {
    // Валидация ID
    if (!userId || !ValidationUtils.isValidUUID(userId)) {
      const error = new Error(FAVORITES_MESSAGES.INVALID_USER_ID);
      error.status = 400;
      throw error;
    }

    // Проверка прав доступа
    if (userId !== requestUserId && userRole !== AUTH_ROLES.ADMIN) {
      const error = new Error(FAVORITES_MESSAGES.ACCESS_DENIED);
      error.status = 403;
      throw error;
    }

    try {
      const deletedCount = await FavoritesModel.clearUserFavorites(userId);

      return {
        message: FAVORITES_MESSAGES.FAVORITES_CLEARED,
        deletedCount,
      };
    } catch (error) {
      console.error("Clear favorites error:", error);
      const serviceError = new Error(FAVORITES_MESSAGES.DATABASE_ERROR);
      serviceError.status = 500;
      throw serviceError;
    }
  }

  /**
   * Получить статистику избранного (только для админов)
   */
  static async getFavoritesStats(userRole) {
    // Проверка прав админа
    if (userRole !== AUTH_ROLES.ADMIN) {
      const error = new Error(FAVORITES_MESSAGES.ACCESS_DENIED);
      error.status = 403;
      throw error;
    }

    try {
      const stats = await FavoritesModel.getFavoritesStats();

      return {
        totalFavorites: stats.totalFavorites,
        uniqueUsers: stats.uniqueUsers,
        uniquePosts: stats.uniquePosts,
        topFavoritedPosts: stats.topFavoritedPosts,
        mostActiveUsers: stats.mostActiveUsers,
        dailyStats: stats.dailyStats,
        averageFavoritesPerUser:
          stats.totalFavorites > 0
            ? (stats.totalFavorites / stats.uniqueUsers).toFixed(2)
            : 0,
        averageFavoritesPerPost:
          stats.totalFavorites > 0
            ? (stats.totalFavorites / stats.uniquePosts).toFixed(2)
            : 0,
      };
    } catch (error) {
      console.error("Get favorites stats error:", error);
      const serviceError = new Error(FAVORITES_MESSAGES.DATABASE_ERROR);
      serviceError.status = 500;
      throw serviceError;
    }
  }

  /**
   * Проверить, находится ли пост в избранном пользователя
   */
  static async checkFavoriteStatus(userId, postId) {
    // Валидация ID
    if (
      !userId ||
      !ValidationUtils.isValidUUID(userId) ||
      !postId ||
      !ValidationUtils.isValidUUID(postId)
    ) {
      return false;
    }

    try {
      return await FavoritesModel.isFavorite(userId, postId);
    } catch (error) {
      console.error("Check favorite status error:", error);
      return false;
    }
  }

  /**
   * Приватный метод: нормализация опций запроса
   */
  static _normalizeOptions(options) {
    const {
      page = FAVORITES_PAGINATION.DEFAULT_PAGE,
      limit = FAVORITES_PAGINATION.DEFAULT_LIMIT,
      sortBy = "createdAt",
      sortOrder = "DESC",
      postStatus = null,
      dateRange = null,
    } = options;

    return {
      page: Math.max(1, parseInt(page) || FAVORITES_PAGINATION.DEFAULT_PAGE),
      limit: Math.min(
        FAVORITES_PAGINATION.MAX_LIMIT,
        Math.max(
          FAVORITES_PAGINATION.MIN_LIMIT,
          parseInt(limit) || FAVORITES_PAGINATION.DEFAULT_LIMIT
        )
      ),
      sortBy: FAVORITES_SORTABLE_FIELDS.includes(sortBy) ? sortBy : "createdAt",
      sortOrder: FAVORITES_SORT_ORDERS.includes(sortOrder?.toUpperCase())
        ? sortOrder.toUpperCase()
        : "DESC",
      postStatus: FAVORITES_FILTERS.POST_STATUS.includes(postStatus)
        ? postStatus
        : null,
      dateRange: FAVORITES_FILTERS.DATE_RANGES.includes(dateRange)
        ? dateRange
        : null,
    };
  }
}
