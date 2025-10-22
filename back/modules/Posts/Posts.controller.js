import PostsService from './Posts.service.js';
import { POSTS_MESSAGES } from './Posts.constants.js';

class PostsController {
  static async getAllPosts(req, res) {
    try {
      const result = await PostsService.getAllPosts(req.query, req.user);
      
      res.status(200).json({
        success: true,
        message: 'Posts retrieved successfully',
        data: {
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

  static async getPostById(req, res) {
    try {
      const post = await PostsService.getPostById(req.params.id, req.user);
      
      res.status(200).json({
        success: true,
        message: 'Post retrieved successfully',
        data: post
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async createPost(req, res) {
    try {
      const newPost = await PostsService.createPost(req.body, req.user);
      
      res.status(201).json({
        success: true,
        message: 'Post created successfully',
        data: newPost
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async updatePost(req, res) {
    try {
      const updatedPost = await PostsService.updatePost(
        req.params.id, 
        req.body, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: 'Post updated successfully',
        data: updatedPost
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async updatePostStatus(req, res) {
    try {
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required'
        });
      }

      const updatedPost = await PostsService.updatePostStatus(
        req.params.id, 
        status, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: 'Post status updated successfully',
        data: updatedPost
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async deletePost(req, res) {
    try {
      const deletedPost = await PostsService.deletePost(req.params.id, req.user);
      
      res.status(200).json({
        success: true,
        message: 'Post deleted successfully',
        data: deletedPost
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async getUserPosts(req, res) {
    try {
      const result = await PostsService.getUserPosts(
        req.params.userId, 
        req.query, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: 'User posts retrieved successfully',
        data: {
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

  static async searchPosts(req, res) {
    try {
      const { q: searchTerm } = req.query;
      
      if (!searchTerm) {
        return res.status(400).json({
          success: false,
          message: 'Search term (q) is required'
        });
      }

      const result = await PostsService.searchPosts(
        searchTerm, 
        req.query, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: 'Search completed successfully',
        data: {
          posts: result.posts,
          pagination: result.pagination,
          searchTerm
        }
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async getPostsStats(req, res) {
    try {
      const stats = await PostsService.getPostsStats(req.user);
      
      res.status(200).json({
        success: true,
        message: 'Posts statistics retrieved successfully',
        data: stats
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }

  static async togglePostStatus(req, res) {
    try {
      const post = await PostsService.getPostById(req.params.id, req.user);
      
      const newStatus = post.status === 'active' ? 'inactive' : 'active';
      
      const updatedPost = await PostsService.updatePostStatus(
        req.params.id, 
        newStatus, 
        req.user
      );
      
      res.status(200).json({
        success: true,
        message: `Post ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`,
        data: updatedPost
      });
    } catch (error) {
      res.status(error.status || 500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
}

export default PostsController;
