/**
 * Роутинг модуля Favorites
 */

import { Router } from "express";
import { FavoritesController } from "./Favorites.controller.js";
import { requireAuth, requireAdmin } from "../../middleware/index.js";

const router = Router();

// Публичные маршруты (требуют авторизации)

/**
 * POST /api/posts/:id/favorite
 * Добавить/убрать пост из избранного (toggle)
 * Доступ: авторизованные пользователи
 */
router.post(
  "/posts/:id/favorite",
  requireAuth,
  FavoritesController.togglePostFavorite
);

/**
 * GET /api/posts/:id/favorite-status
 * Проверить, находится ли пост в избранном пользователя
 * Доступ: авторизованные пользователи
 */
router.get(
  "/posts/:id/favorite-status",
  requireAuth,
  FavoritesController.checkFavoriteStatus
);

/**
 * GET /api/posts/:id/favorites
 * Получить список пользователей, добавивших пост в избранное
 * Доступ: авторизованные пользователи
 */
router.get(
  "/posts/:id/favorites",
  requireAuth,
  FavoritesController.getPostFavorites
);

/**
 * GET /api/users/me/favorites
 * Получить мои избранные посты
 * Доступ: авторизованные пользователи
 */
router.get(
  "/users/me/favorites",
  requireAuth,
  FavoritesController.getMyFavorites
);

/**
 * DELETE /api/users/me/favorites
 * Очистить мое избранное
 * Доступ: авторизованные пользователи
 */
router.delete(
  "/users/me/favorites",
  requireAuth,
  FavoritesController.clearMyFavorites
);

/**
 * GET /api/users/:id/favorites
 * Получить избранные посты пользователя
 * Доступ: владелец или админ
 */
router.get(
  "/users/:id/favorites",
  requireAuth,
  FavoritesController.getUserFavorites
);

/**
 * DELETE /api/users/:id/favorites
 * Очистить избранное пользователя
 * Доступ: владелец или админ
 */
router.delete(
  "/users/:id/favorites",
  requireAuth,
  FavoritesController.clearUserFavorites
);

// Административные маршруты

/**
 * GET /api/favorites/stats
 * Получить статистику избранного
 * Доступ: только админы
 */
router.get(
  "/favorites/stats",
  requireAuth,
  requireAdmin,
  FavoritesController.getFavoritesStats
);

export default router;
