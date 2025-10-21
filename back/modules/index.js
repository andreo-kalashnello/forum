import { Router } from 'express';
import AuthRouter from './Auth/Auth.module.js';
import UsersRouter from './Users/Users.module.js';
import PostsRouter from './Posts/Posts.module.js';
import CategoriesRouter from './Categories/Categories.module.js';
import CommentsRouter from './Comments/Comments.module.js';
import LikesRouter from './Likes/Likes.module.js';
import FavoritesRouter from './Favorites/Favorites.module.js';

const router = Router();

// Подключаем все модули к главному роутеру
router.use(AuthRouter);
router.use(UsersRouter);
router.use(PostsRouter);
router.use(CategoriesRouter);
router.use(CommentsRouter);
router.use(LikesRouter);
router.use(FavoritesRouter);

export default router;
