import { Router } from "express";
import CategoriesController from "./Categories.controller.js";
import {
  requireAuth,
  optionalAuth,
  requireAdmin,
} from "../../middleware/index.js";

const router = Router();

router.get(
  "/categories/stats",
  requireAuth,
  requireAdmin,
  CategoriesController.getCategoriesStats
);

router.get("/categories", CategoriesController.getAllCategories);

router.get("/categories/:id", CategoriesController.getCategoryById);

router.get(
  "/categories/:id/posts",
  optionalAuth,
  CategoriesController.getCategoryPosts
);

router.get("/posts/:postId/categories", CategoriesController.getPostCategories);

router.post(
  "/categories",
  requireAuth,
  requireAdmin,
  CategoriesController.createCategory
);

router.put(
  "/categories/:id",
  requireAuth,
  requireAdmin,
  CategoriesController.updateCategory
);

router.delete(
  "/categories/:id",
  requireAuth,
  requireAdmin,
  CategoriesController.deleteCategory
);

export default router;
