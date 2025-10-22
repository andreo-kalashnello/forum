import express from 'express';
import PostsController from './Posts.controller.js';
import { authMiddleware, optionalAuthMiddleware } from '../../middleware/auth.middleware.js';
import { adminMiddleware } from '../../middleware/admin.middleware.js';
import { upload } from '../../middleware/upload.middleware.js';

const router = express.Router();

router.get('/', optionalAuthMiddleware, PostsController.getAllPosts);

router.get('/search', optionalAuthMiddleware, PostsController.searchPosts);

router.get('/user/:userId', optionalAuthMiddleware, PostsController.getUserPosts);

router.get('/:id', optionalAuthMiddleware, PostsController.getPostById);

router.post('/', authMiddleware, PostsController.createPost);

router.put('/:id', authMiddleware, PostsController.updatePost);

router.delete('/:id', authMiddleware, PostsController.deletePost);

router.get('/stats', authMiddleware, adminMiddleware, PostsController.getPostsStats);

router.patch('/:id/status', authMiddleware, adminMiddleware, PostsController.updatePostStatus);

router.post('/:id/toggle-status', authMiddleware, adminMiddleware, PostsController.togglePostStatus);

export default router;
