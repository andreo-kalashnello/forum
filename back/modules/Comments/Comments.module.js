import { Router } from "express";
import CommentsController from "./Comments.controller.js";
import {
  requireAuth,
  optionalAuth,
  requireAdmin,
} from "../../middleware/index.js";

const router = Router();

// 🌐 Публичные роуты (с опциональной авторизацией)
// GET /api/posts/:id/comments - Получить комментарии поста
router.get(
  "/posts/:id/comments",
  optionalAuth,
  CommentsController.getPostComments
);

// GET /api/users/:id/comments - Получить комментарии пользователя
router.get(
  "/users/:id/comments",
  optionalAuth,
  CommentsController.getUserComments
);

// 👑 Админские роуты (только для администраторов) - ВАЖНО: должны быть ПЕРЕД динамическими роутами
// GET /api/comments/stats - Получить статистику комментариев
router.get(
  "/comments/stats",
  requireAuth,
  requireAdmin,
  CommentsController.getCommentsStats
);

// GET /api/comments/:id - Получить конкретный комментарий
router.get("/comments/:id", optionalAuth, CommentsController.getCommentById);

// 🔐 Защищенные роуты (требуют авторизации)
// POST /api/posts/:id/comments - Создать комментарий к посту
router.post(
  "/posts/:id/comments",
  requireAuth,
  CommentsController.createComment
);

// PUT /api/comments/:id - Обновить комментарий (автор или админ)
router.put("/comments/:id", requireAuth, CommentsController.updateComment);

// DELETE /api/comments/:id - Удалить комментарий (автор или админ)
router.delete("/comments/:id", requireAuth, CommentsController.deleteComment);

// PATCH /api/comments/:id/status - Обновить статус комментария (админ)
router.patch(
  "/comments/:id/status",
  requireAuth,
  requireAdmin,
  CommentsController.updateCommentStatus
);

export default router;
