import express from 'express';
import PostsController from './Posts.controller.js';
import { authMiddleware, optionalAuthMiddleware } from '../../middleware/auth.middleware.js';
import { adminMiddleware } from '../../middleware/admin.middleware.js';
import { upload } from '../../middleware/upload.middleware.js';

const router = express.Router();

// 🌐 Публичные роуты (без аутентификации)
// GET /api/posts - Получить все активные посты
router.get('/', optionalAuthMiddleware, PostsController.getAllPosts);

// GET /api/posts/search - Поиск по активным постам
router.get('/search', optionalAuthMiddleware, PostsController.searchPosts);

// GET /api/posts/user/:userId - Получить активные посты пользователя
router.get('/user/:userId', optionalAuthMiddleware, PostsController.getUserPosts);

// GET /api/posts/:id - Получить пост по ID
router.get('/:id', optionalAuthMiddleware, PostsController.getPostById);

// 🔐 Защищенные роуты (требуют аутентификации)
// POST /api/posts - Создать новый пост
router.post('/', authMiddleware, PostsController.createPost);

// PUT /api/posts/:id - Обновить пост (автор или админ)
router.put('/:id', authMiddleware, PostsController.updatePost);

// DELETE /api/posts/:id - Удалить пост (автор или админ)
router.delete('/:id', authMiddleware, PostsController.deletePost);

// 👑 Админские роуты (только для администраторов)
// GET /api/posts/stats - Получить статистику постов
router.get('/stats', authMiddleware, adminMiddleware, PostsController.getPostsStats);

// PATCH /api/posts/:id/status - Обновить статус поста
router.patch('/:id/status', authMiddleware, adminMiddleware, PostsController.updatePostStatus);

// POST /api/posts/:id/toggle-status - Переключить статус поста
router.post('/:id/toggle-status', authMiddleware, adminMiddleware, PostsController.togglePostStatus);

export default router;
