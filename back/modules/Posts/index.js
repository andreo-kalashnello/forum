// Posts Module - Управление постами форума
// Provides full CRUD operations for forum posts with categories, status management and permissions

import PostsController from './Posts.controller.js';
import PostsService from './Posts.service.js';
import PostsModel from './Posts.model.js';
import PostsRoutes from './Posts.routes.js';
import { 
  POSTS_MESSAGES, 
  POST_STATUS, 
  POST_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_POST_FIELDS
} from './Posts.constants.js';

export {
  PostsController,
  PostsService,
  PostsModel,
  PostsRoutes,
  POSTS_MESSAGES,
  POST_STATUS,
  POST_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_POST_FIELDS
};

export default {
  Controller: PostsController,
  Service: PostsService,
  Model: PostsModel,
  Routes: PostsRoutes,
  Constants: {
    POSTS_MESSAGES,
    POST_STATUS,
    POST_VALIDATION,
    PAGINATION_DEFAULTS,
    SORTABLE_POST_FIELDS
  }
};
