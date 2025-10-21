import { Router } from 'express';
import LikesController from './Likes.controller.js';
import { requireAuth, optionalAuth, requireAdmin } from '../../middleware/index.js';

const router = Router();

// 👑 Админские роуты (только для администраторов) - ВАЖНО: должны быть ПЕРЕД динамическими роутами
// GET /api/likes/stats - Получить статистику лайков
router.get('/likes/stats', requireAuth, requireAdmin, LikesController.getLikesStats);

// 🔐 Защищенные роуты для текущего пользователя (ПЕРЕД динамическими роутами)
// GET /api/users/me/likes - Получить мои лайки в формате словаря
router.get('/users/me/likes', requireAuth, LikesController.getMyLikes);

// 🌐 Публичные роуты (с опциональной авторизацией)
// GET /api/posts/:id/likes - Получить лайки поста
router.get('/posts/:id/likes', optionalAuth, LikesController.getPostLikes);

// GET /api/comments/:id/likes - Получить лайки комментария
router.get('/comments/:id/likes', optionalAuth, LikesController.getCommentLikes);

// GET /api/likes/:id - Получить конкретный лайк
router.get('/likes/:id', optionalAuth, LikesController.getLikeById);

// GET /api/users/:id/likes - Получить лайки пользователя
router.get('/users/:id/likes', optionalAuth, LikesController.getUserLikes);

// 🔐 Защищенные роуты (требуют авторизации)
// POST /api/posts/:id/like - Поставить/убрать лайк посту (toggle)
router.post('/posts/:id/like', requireAuth, LikesController.togglePostLike);

// POST /api/comments/:id/like - Поставить/убрать лайк комментарию (toggle)
router.post('/comments/:id/like', requireAuth, LikesController.toggleCommentLike);

// DELETE /api/likes/:id - Удалить лайк (автор лайка или админ)
router.delete('/likes/:id', requireAuth, LikesController.deleteLike);

export default router;
