import { Router } from 'express';
import PostsController from './Posts.controller.js';
import { requireAuth, optionalAuth, requireAdmin } from '../../middleware/index.js';

const router = Router();

router.get('/posts', optionalAuth, PostsController.getAllPosts);

router.get('/posts/search', optionalAuth, PostsController.searchPosts);

router.get('/posts/stats', requireAuth, requireAdmin, PostsController.getPostsStats);

router.get('/posts/user/:userId', optionalAuth, PostsController.getUserPosts);

router.get('/posts/:id', optionalAuth, PostsController.getPostById);

router.post('/posts', requireAuth, PostsController.createPost);

router.put('/posts/:id', requireAuth, PostsController.updatePost);

router.delete('/posts/:id', requireAuth, PostsController.deletePost);

router.patch('/posts/:id/status', requireAuth, requireAdmin, PostsController.updatePostStatus);

router.post('/posts/:id/toggle-status', requireAuth, requireAdmin, PostsController.togglePostStatus);

export default router;
