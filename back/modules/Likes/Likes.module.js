import { Router } from 'express';
import LikesController from './Likes.controller.js';
import { requireAuth, optionalAuth, requireAdmin } from '../../middleware/index.js';

const router = Router();

router.get('/likes/stats', requireAuth, requireAdmin, LikesController.getLikesStats);

router.get('/users/me/likes', requireAuth, LikesController.getMyLikes);

router.get('/posts/:id/likes', optionalAuth, LikesController.getPostLikes);

router.get('/comments/:id/likes', optionalAuth, LikesController.getCommentLikes);

router.get('/likes/:id', optionalAuth, LikesController.getLikeById);

router.get('/users/:id/likes', optionalAuth, LikesController.getUserLikes);

router.post('/posts/:id/like', requireAuth, LikesController.togglePostLike);

router.post('/comments/:id/like', requireAuth, LikesController.toggleCommentLike);

router.delete('/likes/:id', requireAuth, LikesController.deleteLike);

export default router;
