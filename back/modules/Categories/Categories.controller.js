import CategoriesService from './Categories.service.js';
import { CATEGORIES_MESSAGES } from './Categories.constants.js';

class CategoriesController {
  static async getAllCategories(req, res) {
    try {
      const result = await CategoriesService.getAllCategories(req.query);
      
      res.status(200).json({
        success: true,
        message: 'Categories retrieved successfully',
        data: {
          categories: result.categories,
          pagination: result.pagination
        }
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async getCategoryById(req, res) {
    try {
      const category = await CategoriesService.getCategoryById(req.params.id);
      
      res.status(200).json({
        success: true,
        message: 'Category retrieved successfully',
        data: category
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async createCategory(req, res) {
    try {
      const newCategory = await CategoriesService.createCategory(req.body, req.user);
      
      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: newCategory
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async updateCategory(req, res) {
    try {
      const updatedCategory = await CategoriesService.updateCategory(
        req.params.id, 
        req.body, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: updatedCategory
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async deleteCategory(req, res) {
    try {
      const deletedCategory = await CategoriesService.deleteCategory(req.params.id, req.user);
      
      res.status(200).json({
        success: true,
        message: 'Category deleted successfully',
        data: deletedCategory
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async getCategoryPosts(req, res) {
    try {
      const result = await CategoriesService.getCategoryPosts(
        req.params.id, 
        req.query, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: 'Category posts retrieved successfully',
        data: {
          category: result.category,
          posts: result.posts,
          pagination: result.pagination
        }
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async getCategoriesStats(req, res) {
    try {
      const stats = await CategoriesService.getCategoriesStats(req.user);
      
      res.status(200).json({
        success: true,
        message: 'Categories statistics retrieved successfully',
        data: stats
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async getPostCategories(req, res) {
    try {
      const categories = await CategoriesService.getPostCategories(req.params.postId);
      
      res.status(200).json({
        success: true,
        message: 'Post categories retrieved successfully',
        data: categories
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}

export default CategoriesController;
