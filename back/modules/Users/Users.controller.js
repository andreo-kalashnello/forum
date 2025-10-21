import { Router } from 'express';
import UsersService from './Users.service.js';
import { requireAuth, requireAdmin } from '../../middleware/index.js';
import { USERS_MESSAGES } from './Users.constants.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Конфигурация multer для аватаров
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'public/uploads/avatars';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${uniqueSuffix}${ext}`);
  }
});

const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

const router = Router();

// ВАЖНО: Специфичные роуты ДОЛЖНЫ идти ПЕРЕД общими роутами с параметрами!

// GET /api/users/me - Получить свой профиль
router.get('/users/me', requireAuth, async (req, res) => {
  try {
    console.log('👤 Get my profile request:', { by: req.user.username });

    const user = await UsersService.getUserProfile(req.user.userId, req.user);

    return res.json({
      success: true,
      message: 'User profile retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error('❌ Get my profile failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/users/stats - Получить статистику пользователей (только admin)
router.get('/users/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    console.log('📊 Get users stats request:', { by: req.user.username });

    const stats = await UsersService.getUsersStats(req.user);

    return res.json({
      success: true,
      message: 'Users stats retrieved successfully',
      data: stats
    });
  } catch (error) {
    console.error('❌ Get users stats failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/users/debug - Отладочный роут
router.get('/users/debug', async (req, res) => {
  return res.json({
    success: true,
    message: 'Debug route works without auth',
    timestamp: new Date().toISOString()
  });
});

// GET /api/users/test - Тестовый роут для отладки
router.get('/users/test', requireAuth, async (req, res) => {
  try {
    console.log('🧪 Test route - req.user:', JSON.stringify(req.user, null, 2));
    
    return res.json({
      success: true,
      message: 'Test route works',
      user: req.user,
      isAdmin: req.user.role === 'admin'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/users - Получить список всех пользователей (только admin)
router.get('/users', requireAuth, async (req, res) => {
  try {
    // Проверка роли админа прямо в контроллере
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden - admin role required'
      });
    }
    
    console.log('📋 Get users list request:', { 
      by: req.user.username,
      role: req.user.role,
      userId: req.user.userId,
      query: req.query 
    });

    const result = await UsersService.getAllUsers(req.query, req.user);

    return res.json({
      success: true,
      message: 'Users list retrieved successfully',
      data: result.users,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('❌ Get users list failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/users/:id - Получить профиль пользователя (публичный доступ)
router.get('/users/:id', async (req, res) => {
  try {
    console.log('👤 Get user profile request:', { 
      userId: req.params.id, 
      by: req.user?.username || 'guest'
    });

    // Для публичного доступа передаём null вместо req.user если не авторизован
    const user = await UsersService.getUserProfile(req.params.id, req.user || null);

    return res.json({
      success: true,
      message: 'User profile retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error('❌ Get user profile failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/users/:id/posts - Получить посты пользователя (публичный доступ)
router.get('/users/:id/posts', async (req, res) => {
  try {
    console.log('📝 Get user posts request:', { 
      userId: req.params.id, 
      by: req.user?.username || 'guest'
    });

    const posts = await UsersService.getUserPosts(req.params.id, req.query, req.user || null);

    return res.json({
      success: true,
      message: 'User posts retrieved successfully',
      data: posts
    });
  } catch (error) {
    console.error('❌ Get user posts failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// GET /api/users/:id/comments - Получить комментарии пользователя
router.get('/users/:id/comments', requireAuth, async (req, res) => {
  try {
    console.log('💬 Get user comments request:', { 
      userId: req.params.id, 
      by: req.user.username 
    });

    const comments = await UsersService.getUserComments(req.params.id, req.query, req.user);

    return res.json({
      success: true,
      message: 'User comments retrieved successfully',
      data: comments
    });
  } catch (error) {
    console.error('❌ Get user comments failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// PATCH /api/users/:id - Обновить профиль пользователя
router.patch('/users/:id', requireAuth, async (req, res) => {
  try {
    console.log('✏️ Update user profile request:', { 
      userId: req.params.id, 
      by: req.user.username,
      updates: Object.keys(req.body)
    });

    const updatedUser = await UsersService.updateUserProfile(
      req.params.id, 
      req.body, 
      req.user
    );

    return res.json({
      success: true,
      message: USERS_MESSAGES.USER_UPDATED,
      data: updatedUser
    });
  } catch (error) {
    console.error('❌ Update user profile failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// PATCH /api/users/:id/avatar - Обновить аватар пользователя
router.patch('/users/:id/avatar', requireAuth, async (req, res) => {
  try {
    console.log('🖼️ Update user avatar request:', { 
      userId: req.params.id, 
      by: req.user.username 
    });

    // TODO: Добавить multer middleware для загрузки файлов
    const updatedUser = await UsersService.updateUserAvatar(
      req.params.id, 
      req.file, 
      req.user
    );

    return res.json({
      success: true,
      message: USERS_MESSAGES.AVATAR_UPDATED,
      data: updatedUser
    });
  } catch (error) {
    console.error('❌ Update user avatar failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// PATCH /api/users/:id/block - Заблокировать/разблокировать пользователя (только admin)
router.patch('/users/:id/block', requireAuth, async (req, res) => {
  try {
    console.log('🚫 Toggle user block request:', { 
      userId: req.params.id, 
      by: req.user.username,
      isBlocked: req.body.isBlocked
    });

    const { isBlocked } = req.body;

    if (typeof isBlocked !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isBlocked field must be a boolean'
      });
    }

    const updatedUser = await UsersService.toggleUserBlock(
      req.params.id, 
      isBlocked, 
      req.user
    );

    const message = isBlocked ? USERS_MESSAGES.USER_BLOCKED : USERS_MESSAGES.USER_UNBLOCKED;

    return res.json({
      success: true,
      message,
      data: updatedUser
    });
  } catch (error) {
    console.error('❌ Toggle user block failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// PATCH /api/users/:id/role - Изменить роль пользователя (только admin)
router.patch('/users/:id/role', requireAuth, async (req, res) => {
  try {
    console.log('👑 Update user role request:', { 
      userId: req.params.id, 
      by: req.user.username,
      newRole: req.body.role
    });

    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: 'Role field is required'
      });
    }

    const updatedUser = await UsersService.updateUserRole(
      req.params.id, 
      role, 
      req.user
    );

    return res.json({
      success: true,
      message: USERS_MESSAGES.ROLE_UPDATED,
      data: updatedUser
    });
  } catch (error) {
    console.error('❌ Update user role failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// DELETE /api/users/:id - Удалить пользователя (только admin)
router.delete('/users/:id', requireAuth, async (req, res) => {
  try {
    console.log('🗑️ Delete user request:', { 
      userId: req.params.id, 
      by: req.user.username 
    });

    const deletedUser = await UsersService.deleteUser(req.params.id, req.user);

    return res.json({
      success: true,
      message: USERS_MESSAGES.USER_DELETED,
      data: {
        id: deletedUser.id,
        username: deletedUser.username
      }
    });
  } catch (error) {
    console.error('❌ Delete user failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

// POST /api/users/:id/avatar - Загрузить аватар пользователя
router.post('/users/:id/avatar', requireAuth, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    console.log('📸 Upload avatar request:', { 
      userId: req.params.id, 
      by: req.user.username,
      file: req.file ? req.file.filename : 'no file'
    });

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No avatar file uploaded'
      });
    }

    // Проверяем права доступа (только сам пользователь или админ)
    if (req.user.id !== req.params.id && req.user.role !== 'admin') {
      // Удаляем загруженный файл если нет прав
      fs.unlinkSync(req.file.path);
      return res.status(403).json({
        success: false,
        message: 'You can only upload your own avatar'
      });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const updatedUser = await UsersService.updateUserAvatar(req.params.id, avatarUrl);

    return res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatarUrl: updatedUser.avatarUrl,
        user: updatedUser
      }
    });
  } catch (error) {
    // Удаляем файл если произошла ошибка
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('❌ Upload avatar failed:', error.message);
    return res.status(error.status || 500).json({
      success: false,
      message: error.message
    });
  }
});

export default router;
