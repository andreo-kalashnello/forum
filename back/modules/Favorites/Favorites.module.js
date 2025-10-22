/**
 * Роутинг модуля Favorites
 */

import { Router } from "express";
import { FavoritesController } from "./Favorites.controller.js";
import { requireAuth, requireAdmin } from "../../middleware/index.js";

const router = Router();


router.post(
  "/posts/:id/favorite",
  requireAuth,
  FavoritesController.togglePostFavorite
);

router.get(
  "/posts/:id/favorite-status",
  requireAuth,
  FavoritesController.checkFavoriteStatus
);


router.get(
  "/posts/:id/favorites",
  requireAuth,
  FavoritesController.getPostFavorites
);


router.get(
  "/users/me/favorites",
  requireAuth,
  FavoritesController.getMyFavorites
);


router.delete(
  "/users/me/favorites",
  requireAuth,
  FavoritesController.clearMyFavorites
);


router.get(
  "/users/:id/favorites",
  requireAuth,
  FavoritesController.getUserFavorites
);


router.delete(
  "/users/:id/favorites",
  requireAuth,
  FavoritesController.clearUserFavorites
);


router.get(
  "/favorites/stats",
  requireAuth,
  requireAdmin,
  FavoritesController.getFavoritesStats
);

export default router;
