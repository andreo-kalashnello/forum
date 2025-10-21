import { Router } from 'express';
import PostsController from './Posts.controller.js';
import { requireAuth, optionalAuth, requireAdmin } from '../../middleware/index.js';

const router = Router();

// 🌐 Публичные роуты (без аутентификации или с опциональной)
// GET /api/posts - Получить все посты (с фильтрацией для обычных пользователей)
router.get('/posts', optionalAuth, PostsController.getAllPosts);

// GET /api/posts/search - Поиск по постам
router.get('/posts/search', optionalAuth, PostsController.searchPosts);

// GET /api/posts/stats - Получить статистику постов (только админ)
router.get('/posts/stats', requireAuth, requireAdmin, PostsController.getPostsStats);

// GET /api/posts/user/:userId - Получить посты пользователя
router.get('/posts/user/:userId', optionalAuth, PostsController.getUserPosts);

// GET /api/posts/:id - Получить пост по ID
router.get('/posts/:id', optionalAuth, PostsController.getPostById);

// 🔐 Защищенные роуты (требуют аутентификации)
// POST /api/posts - Создать новый пост
router.post('/posts', requireAuth, PostsController.createPost);

// PUT /api/posts/:id - Обновить пост (автор или админ)
router.put('/posts/:id', requireAuth, PostsController.updatePost);

// DELETE /api/posts/:id - Удалить пост (автор или админ)
router.delete('/posts/:id', requireAuth, PostsController.deletePost);

// 👑 Админские роуты (только для администраторов)
// PATCH /api/posts/:id/status - Обновить статус поста
router.patch('/posts/:id/status', requireAuth, requireAdmin, PostsController.updatePostStatus);

// POST /api/posts/:id/toggle-status - Переключить статус поста
router.post('/posts/:id/toggle-status', requireAuth, requireAdmin, PostsController.togglePostStatus);

export default router;
