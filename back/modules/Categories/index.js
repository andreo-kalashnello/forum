// Categories Module - Управление категориями постов форума
// Provides full CRUD operations for categories with admin-only access for modifications

import CategoriesController from "./Categories.controller.js";
import CategoriesService from "./Categories.service.js";
import CategoriesModel from "./Categories.model.js";
import CategoriesRoutes from "./Categories.module.js";
import {
  CATEGORIES_MESSAGES,
  USER_ROLES,
  CATEGORY_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_CATEGORY_FIELDS,
  SORTABLE_POSTS_FIELDS,
} from "./Categories.constants.js";

export {
  CategoriesController,
  CategoriesService,
  CategoriesModel,
  CategoriesRoutes,
  CATEGORIES_MESSAGES,
  USER_ROLES,
  CATEGORY_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_CATEGORY_FIELDS,
  SORTABLE_POSTS_FIELDS,
};

export default {
  Controller: CategoriesController,
  Service: CategoriesService,
  Model: CategoriesModel,
  Routes: CategoriesRoutes,
  Constants: {
    CATEGORIES_MESSAGES,
    USER_ROLES,
    CATEGORY_VALIDATION,
    PAGINATION_DEFAULTS,
    SORTABLE_CATEGORY_FIELDS,
    SORTABLE_POSTS_FIELDS,
  },
};
