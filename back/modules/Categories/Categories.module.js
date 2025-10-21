import { Router } from "express";
import CategoriesController from "./Categories.controller.js";
import {
  requireAuth,
  optionalAuth,
  requireAdmin,
} from "../../middleware/index.js";

const router = Router();

// 👑 Админские роуты (должны быть ПЕРЕД динамическими роутами)
// GET /api/categories/stats - Получить статистику категорий
router.get(
  "/categories/stats",
  requireAuth,
  requireAdmin,
  CategoriesController.getCategoriesStats
);

// 🌐 Публичные роуты (доступны всем)
// GET /api/categories - Получить все категории
router.get("/categories", CategoriesController.getAllCategories);

// GET /api/categories/:id - Получить конкретную категорию
router.get("/categories/:id", CategoriesController.getCategoryById);

// GET /api/categories/:id/posts - Получить посты категории (с опциональной аутентификацией)
router.get(
  "/categories/:id/posts",
  optionalAuth,
  CategoriesController.getCategoryPosts
);

// GET /api/posts/:postId/categories - Получить категории поста (публичный роут)
router.get("/posts/:postId/categories", CategoriesController.getPostCategories);

// 👑 Админские роуты (модификация данных)
// POST /api/categories - Создать новую категорию
router.post(
  "/categories",
  requireAuth,
  requireAdmin,
  CategoriesController.createCategory
);

// PUT /api/categories/:id - Обновить категорию
router.put(
  "/categories/:id",
  requireAuth,
  requireAdmin,
  CategoriesController.updateCategory
);

// DELETE /api/categories/:id - Удалить категорию
router.delete(
  "/categories/:id",
  requireAuth,
  requireAdmin,
  CategoriesController.deleteCategory
);

export default router;
