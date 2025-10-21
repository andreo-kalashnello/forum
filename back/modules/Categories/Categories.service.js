import CategoriesModel from "./Categories.model.js";
import { ValidationUtils } from "../../utils/index.js";
import {
  CATEGORIES_MESSAGES,
  USER_ROLES,
  CATEGORY_VALIDATION,
  PAGINATION_DEFAULTS,
  SORTABLE_CATEGORY_FIELDS,
  SORTABLE_POSTS_FIELDS,
} from "./Categories.constants.js";

class CategoriesService {
  // Получить все категории с фильтрацией
  static async getAllCategories(queryParams) {
    try {
      console.log("📋 Getting categories list:", queryParams);

      // Простая валидация без сложных операций
      const validatedParams = {
        page: Math.max(1, parseInt(queryParams.page) || 1),
        limit: Math.min(100, Math.max(1, parseInt(queryParams.limit) || 10)),
        sortBy: "createdAt",
        sortOrder: "DESC",
        search: null,
      };

      console.log("✅ Validated params:", validatedParams);

      const result = await CategoriesModel.getAllCategories(validatedParams);

      console.log("✅ Categories list retrieved:", {
        count: result.categories.length,
        totalCategories: result.pagination.totalCategories,
      });

      return result;
    } catch (error) {
      console.error("❌ Get categories list error:", error.message);
      throw error;
    }
  }

  // Получить конкретную категорию
  static async getCategoryById(categoryId) {
    try {
      console.log("📄 Getting category by ID:", categoryId);

      if (!ValidationUtils.isValidUUID(categoryId)) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_CATEGORY_ID);
        error.status = 400;
        throw error;
      }

      const category = await CategoriesModel.getCategoryById(categoryId);

      if (!category) {
        const error = new Error(CATEGORIES_MESSAGES.CATEGORY_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      console.log("✅ Category retrieved:", {
        categoryId,
        title: category.title,
        postsCount: category.postsCount,
      });

      return category;
    } catch (error) {
      console.error("❌ Get category error:", error.message);
      throw error;
    }
  }

  // Создать новую категорию (только админ)
  static async createCategory(categoryData, currentUser) {
    try {
      console.log("📝 Creating new category:", {
        by: currentUser.username,
        title: categoryData.title,
      });

      // Проверяем права доступа
      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(CATEGORIES_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      // Валидация данных категории
      const validatedData = await this.validateCategoryData(categoryData);

      // Проверяем уникальность названия
      const existingCategory = await CategoriesModel.getCategoryByTitle(
        validatedData.title
      );
      if (existingCategory) {
        const error = new Error(CATEGORIES_MESSAGES.CATEGORY_TITLE_TAKEN);
        error.status = 409;
        throw error;
      }

      const newCategory = await CategoriesModel.createCategory(validatedData);

      console.log("✅ Category created:", {
        categoryId: newCategory.id,
        title: newCategory.title,
      });

      return newCategory;
    } catch (error) {
      console.error("❌ Create category error:", error.message);
      throw error;
    }
  }

  // Обновить категорию (только админ)
  static async updateCategory(categoryId, updateData, currentUser) {
    try {
      console.log("✏️ Updating category:", {
        categoryId,
        by: currentUser.username,
        fields: Object.keys(updateData),
      });

      // Проверяем права доступа
      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(CATEGORIES_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(categoryId)) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_CATEGORY_ID);
        error.status = 400;
        throw error;
      }

      const category = await CategoriesModel.getCategoryById(categoryId);

      if (!category) {
        const error = new Error(CATEGORIES_MESSAGES.CATEGORY_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      // Валидация обновляемых данных
      const validatedData = await this.validateUpdateData(updateData);

      // Если обновляется название, проверяем уникальность
      if (validatedData.title && validatedData.title !== category.title) {
        const existingCategory = await CategoriesModel.getCategoryByTitle(
          validatedData.title
        );
        if (existingCategory) {
          const error = new Error(CATEGORIES_MESSAGES.CATEGORY_TITLE_TAKEN);
          error.status = 409;
          throw error;
        }
      }

      const updatedCategory = await CategoriesModel.updateCategory(
        categoryId,
        validatedData
      );

      console.log("✅ Category updated:", {
        categoryId,
        title: updatedCategory.title,
      });

      return updatedCategory;
    } catch (error) {
      console.error("❌ Update category error:", error.message);
      throw error;
    }
  }

  // Удалить категорию (только админ)
  static async deleteCategory(categoryId, currentUser) {
    try {
      console.log("🗑️ Deleting category:", {
        categoryId,
        by: currentUser.username,
      });

      // Проверяем права доступа
      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(CATEGORIES_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(categoryId)) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_CATEGORY_ID);
        error.status = 400;
        throw error;
      }

      const category = await CategoriesModel.getCategoryById(categoryId);

      if (!category) {
        const error = new Error(CATEGORIES_MESSAGES.CATEGORY_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      // Проверяем есть ли связанные посты
      if (category.postsCount > 0) {
        const error = new Error(
          CATEGORIES_MESSAGES.CANNOT_DELETE_CATEGORY_WITH_POSTS
        );
        error.status = 409;
        throw error;
      }

      const deletedCategory = await CategoriesModel.deleteCategory(categoryId);

      console.log("✅ Category deleted:", {
        categoryId,
        title: deletedCategory.title,
      });

      return deletedCategory;
    } catch (error) {
      console.error("❌ Delete category error:", error.message);
      throw error;
    }
  }

  // Получить посты категории
  static async getCategoryPosts(categoryId, queryParams, currentUser) {
    try {
      console.log("📋 Getting category posts:", {
        categoryId,
        by: currentUser?.username || "anonymous",
      });

      if (!ValidationUtils.isValidUUID(categoryId)) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_CATEGORY_ID);
        error.status = 400;
        throw error;
      }

      // Проверяем существование категории
      const category = await CategoriesModel.getCategoryById(categoryId);
      if (!category) {
        const error = new Error(CATEGORIES_MESSAGES.CATEGORY_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      // Валидация параметров запроса
      const validatedParams = this.validateAndPreparePostsParams(queryParams);

      // Если пользователь не админ, показываем только активные посты
      if (!currentUser || currentUser.role !== USER_ROLES.ADMIN) {
        validatedParams.status = "active";
      }

      const result = await CategoriesModel.getCategoryPosts(
        categoryId,
        validatedParams
      );

      console.log("✅ Category posts retrieved:", {
        categoryId,
        title: category.title,
        postsCount: result.posts.length,
        totalPosts: result.pagination.totalPosts,
      });

      return {
        category,
        ...result,
      };
    } catch (error) {
      console.error("❌ Get category posts error:", error.message);
      throw error;
    }
  }

  // Получить статистику категорий (только админ)
  static async getCategoriesStats(currentUser) {
    try {
      console.log("📊 Getting categories statistics:", {
        by: currentUser.username,
      });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(CATEGORIES_MESSAGES.ADMIN_ONLY);
        error.status = 403;
        throw error;
      }

      const stats = await CategoriesModel.getCategoriesStats();

      console.log("✅ Categories statistics retrieved:", stats.overview);
      return stats;
    } catch (error) {
      console.error("❌ Get categories statistics error:", error.message);
      throw error;
    }
  }

  // Получить категории поста
  static async getPostCategories(postId) {
    try {
      console.log("📋 Getting post categories:", postId);

      if (!ValidationUtils.isValidUUID(postId)) {
        const error = new Error("Invalid post ID format");
        error.status = 400;
        throw error;
      }

      const categories = await CategoriesModel.getPostCategories(postId);

      console.log("✅ Post categories retrieved:", {
        postId,
        categoriesCount: categories.length,
      });

      return categories;
    } catch (error) {
      console.error("❌ Get post categories error:", error.message);
      throw error;
    }
  }

  // Валидация данных категории
  static async validateCategoryData(categoryData) {
    const validatedData = {};

    // Валидация названия
    if (!categoryData.title || typeof categoryData.title !== "string") {
      const error = new Error(CATEGORIES_MESSAGES.TITLE_REQUIRED);
      error.status = 400;
      throw error;
    }

    const title = categoryData.title.trim();
    if (
      title.length < CATEGORY_VALIDATION.TITLE.MIN_LENGTH ||
      title.length > CATEGORY_VALIDATION.TITLE.MAX_LENGTH
    ) {
      const error = new Error(CATEGORIES_MESSAGES.INVALID_TITLE);
      error.status = 400;
      throw error;
    }

    validatedData.title = ValidationUtils.sanitizeString(title);

    // Валидация описания (необязательное поле)
    if (categoryData.description) {
      if (typeof categoryData.description !== "string") {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_DESCRIPTION);
        error.status = 400;
        throw error;
      }

      const description = categoryData.description.trim();
      if (
        description.length < CATEGORY_VALIDATION.DESCRIPTION.MIN_LENGTH ||
        description.length > CATEGORY_VALIDATION.DESCRIPTION.MAX_LENGTH
      ) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_DESCRIPTION);
        error.status = 400;
        throw error;
      }

      validatedData.description = ValidationUtils.sanitizeString(description);
    }

    return validatedData;
  }

  // Валидация данных для обновления
  static async validateUpdateData(updateData) {
    const validatedData = {};

    if (updateData.title !== undefined) {
      if (typeof updateData.title !== "string") {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_TITLE);
        error.status = 400;
        throw error;
      }

      const title = updateData.title.trim();
      if (
        title.length < CATEGORY_VALIDATION.TITLE.MIN_LENGTH ||
        title.length > CATEGORY_VALIDATION.TITLE.MAX_LENGTH
      ) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_TITLE);
        error.status = 400;
        throw error;
      }

      validatedData.title = ValidationUtils.sanitizeString(title);
    }

    if (updateData.description !== undefined) {
      if (
        updateData.description !== null &&
        typeof updateData.description !== "string"
      ) {
        const error = new Error(CATEGORIES_MESSAGES.INVALID_DESCRIPTION);
        error.status = 400;
        throw error;
      }

      if (updateData.description) {
        const description = updateData.description.trim();
        if (
          description.length < CATEGORY_VALIDATION.DESCRIPTION.MIN_LENGTH ||
          description.length > CATEGORY_VALIDATION.DESCRIPTION.MAX_LENGTH
        ) {
          const error = new Error(CATEGORIES_MESSAGES.INVALID_DESCRIPTION);
          error.status = 400;
          throw error;
        }

        validatedData.description = ValidationUtils.sanitizeString(description);
      } else {
        validatedData.description = null;
      }
    }

    return validatedData;
  }

  // Валидация и подготовка параметров запроса для категорий
  static validateAndPrepareQueryParams(queryParams) {
    const {
      page = PAGINATION_DEFAULTS.PAGE,
      limit = PAGINATION_DEFAULTS.LIMIT,
      search,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = queryParams;

    // Валидация пагинации
    const validatedPage = Math.max(1, parseInt(page) || 1);
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

    // Валидация сортировки
    const validatedSortBy = SORTABLE_CATEGORY_FIELDS.includes(sortBy)
      ? sortBy
      : "createdAt";
    const validatedSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase())
      ? sortOrder.toUpperCase()
      : "DESC";

    return {
      page: validatedPage,
      limit: validatedLimit,
      search: search ? ValidationUtils.sanitizeString(search.trim()) : null,
      sortBy: validatedSortBy,
      sortOrder: validatedSortOrder,
    };
  }

  // Валидация параметров для постов категории
  static validateAndPreparePostsParams(queryParams) {
    const {
      page = PAGINATION_DEFAULTS.PAGE,
      limit = PAGINATION_DEFAULTS.LIMIT,
      status,
      sortBy = "createdAt",
      sortOrder = "DESC",
    } = queryParams;

    // Валидация пагинации
    const validatedPage = Math.max(1, parseInt(page) || 1);
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

    // Валидация сортировки
    const validatedSortBy = SORTABLE_POSTS_FIELDS.includes(sortBy)
      ? sortBy
      : "createdAt";
    const validatedSortOrder = ["ASC", "DESC"].includes(sortOrder.toUpperCase())
      ? sortOrder.toUpperCase()
      : "DESC";

    return {
      page: validatedPage,
      limit: validatedLimit,
      status:
        status && ["active", "inactive", "blocked"].includes(status)
          ? status
          : null,
      sortBy: validatedSortBy,
      sortOrder: validatedSortOrder,
    };
  }
}

export default CategoriesService;
