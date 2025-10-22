import UsersModel from './Users.model.js';
import PostsModel from '../Posts/Posts.model.js';
import CommentsModel from '../Comments/Comments.model.js';
import { ValidationUtils, PasswordUtils } from '../../utils/index.js';
import { 
  USERS_MESSAGES, 
  USER_ROLES, 
  PAGINATION_DEFAULTS, 
  USER_VALIDATION,
  SORTABLE_USER_FIELDS 
} from './Users.constants.js';

class UsersService {
  static async getAllUsers(queryParams, currentUser) {
    try {
      console.log('🔍 Users service getAllUsers called with:', {
        currentUserRole: currentUser.role,
        expectedRole: USER_ROLES.ADMIN,
        isAdmin: currentUser.role === USER_ROLES.ADMIN
      });
      
      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      const options = this.validateAndPrepareQueryParams(queryParams);
      
      console.log('📋 Getting users list with options:', options);
      
      const result = await UsersModel.getAllUsers(options);
      
      console.log('✅ Users list retrieved:', {
        totalUsers: result.pagination.totalUsers,
        currentPage: result.pagination.currentPage,
        usersCount: result.users.length
      });

      return result;
    } catch (error) {
      console.error('❌ Get users list error:', error.message);
      throw error;
    }
  }

  static async getUserProfile(userId, currentUser) {
    try {
      console.log('👤 Getting user profile:', { 
        userId, 
        requestedBy: currentUser?.userId || 'guest' 
      });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserById(userId);
      
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const isOwner = currentUser && currentUser.userId === userId;
      const isAdmin = currentUser && currentUser.role === USER_ROLES.ADMIN;

      if (!isOwner && !isAdmin) {
        const { email, isBlocked, emailVerified, ...publicProfile } = user;
        console.log('✅ Public profile retrieved:', { userId: user.id, username: user.username });
        return publicProfile;
      }

      console.log('✅ Full profile retrieved:', { userId: user.id, username: user.username });
      return user;
    } catch (error) {
      console.error('❌ Get user profile error:', error.message);
      throw error;
    }
  }

  static async updateUserProfile(userId, updateData, currentUser) {
    try {
      console.log('✏️ Updating user profile:', { userId, updatedBy: currentUser.userId });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      if (currentUser.role !== USER_ROLES.ADMIN && currentUser.userId !== userId) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      const existingUser = await UsersModel.getUserById(userId);
      if (!existingUser) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const validatedData = await this.validateUpdateData(updateData, userId);

      if (Object.keys(validatedData).length === 0) {
        const error = new Error(USERS_MESSAGES.NO_CHANGES_MADE);
        error.status = 400;
        throw error;
      }

      const updatedUser = await UsersModel.updateUser(userId, validatedData);
      
      console.log('✅ User profile updated:', { userId, changes: Object.keys(validatedData) });
      return updatedUser;
    } catch (error) {
      console.error('❌ Update user profile error:', error.message);
      throw error;
    }
  }

  static async updateUserAvatar(userId, avatarFile, currentUser) {
    try {
      console.log('🖼️ Updating user avatar:', { userId, updatedBy: currentUser.userId });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      if (currentUser.role !== USER_ROLES.ADMIN && currentUser.userId !== userId) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      const existingUser = await UsersModel.getUserById(userId);
      if (!existingUser) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const avatarUrl = `/uploads/avatars/${userId}_${Date.now()}.jpg`;
      
      const updatedUser = await UsersModel.updateUserAvatar(userId, avatarUrl);
      
      console.log('✅ User avatar updated:', { userId, avatarUrl });
      return updatedUser;
    } catch (error) {
      console.error('❌ Update user avatar error:', error.message);
      throw error;
    }
  }

  static async toggleUserBlock(userId, isBlocked, currentUser) {
    try {
      console.log('🚫 Toggling user block:', { userId, isBlocked, by: currentUser.userId });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      if (currentUser.userId === userId) {
        const error = new Error(USERS_MESSAGES.CANNOT_BLOCK_SELF);
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserById(userId);
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const updatedUser = await UsersModel.toggleUserBlock(userId, isBlocked);
      
      const action = isBlocked ? 'blocked' : 'unblocked';
      console.log(`✅ User ${action}:`, { userId, username: user.username });
      
      return updatedUser;
    } catch (error) {
      console.error('❌ Toggle user block error:', error.message);
      throw error;
    }
  }

  static async updateUserRole(userId, newRole, currentUser) {
    try {
      console.log('👑 Updating user role:', { userId, newRole, by: currentUser.userId });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      if (currentUser.userId === userId) {
        const error = new Error(USERS_MESSAGES.CANNOT_CHANGE_OWN_ROLE);
        error.status = 400;
        throw error;
      }

      if (!Object.values(USER_ROLES).includes(newRole)) {
        const error = new Error(USERS_MESSAGES.INVALID_ROLE);
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserById(userId);
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const updatedUser = await UsersModel.updateUserRole(userId, newRole);
      
      console.log('✅ User role updated:', { userId, oldRole: user.role, newRole });
      return updatedUser;
    } catch (error) {
      console.error('❌ Update user role error:', error.message);
      throw error;
    }
  }

  static async deleteUser(userId, currentUser) {
    try {
      console.log('🗑️ Deleting user:', { userId, by: currentUser.userId });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      if (currentUser.userId === userId) {
        const error = new Error(USERS_MESSAGES.CANNOT_DELETE_SELF);
        error.status = 400;
        throw error;
      }

      const deletedUser = await UsersModel.deleteUser(userId);
      
      console.log('✅ User deleted:', { userId, username: deletedUser.username });
      return deletedUser;
    } catch (error) {
      console.error('❌ Delete user error:', error.message);
      throw error;
    }
  }

  static async getUsersStats(currentUser) {
    try {
      console.log('📊 Getting users statistics:', { by: currentUser.userId });

      if (currentUser.role !== USER_ROLES.ADMIN) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      const stats = await UsersModel.getUsersStats();
      
      console.log('✅ Users statistics retrieved:', stats);
      return stats;
    } catch (error) {
      console.error('❌ Get users statistics error:', error.message);
      throw error;
    }
  }

  static async updateUserAvatar(userId, avatarUrl) {
    try {
      console.log('📸 Updating user avatar:', { userId, avatarUrl });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserById(userId);
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const updatedUser = await UsersModel.updateUser(userId, { avatarUrl });
      
      console.log('✅ User avatar updated:', { userId, avatarUrl });
      return updatedUser;
    } catch (error) {
      console.error('❌ Update user avatar error:', error.message);
      throw error;
    }
  }

  static validateAndPrepareQueryParams(queryParams) {
    const {
      page = PAGINATION_DEFAULTS.PAGE,
      limit = PAGINATION_DEFAULTS.LIMIT,
      role,
      isBlocked,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = queryParams;

    const validatedPage = Math.max(1, parseInt(page) || 1);
    const validatedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

    const validatedSortBy = SORTABLE_USER_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
    const validatedSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) 
      ? sortOrder.toUpperCase() 
      : 'DESC';

    return {
      page: validatedPage,
      limit: validatedLimit,
      role: role && Object.values(USER_ROLES).includes(role) ? role : null,
      isBlocked: isBlocked !== undefined ? isBlocked === 'true' : null,
      search: search ? ValidationUtils.sanitizeString(search.trim()) : null,
      sortBy: validatedSortBy,
      sortOrder: validatedSortOrder
    };
  }

  static async validateUpdateData(updateData, userId) {
    const validatedData = {};

    if (updateData.username !== undefined) {
      const username = updateData.username.trim();
      
      if (!ValidationUtils.isValidUsername(username)) {
        const error = new Error(USERS_MESSAGES.INVALID_USERNAME_FORMAT);
        error.status = 400;
        throw error;
      }

      const existingUser = await UsersModel.getUserByUsername(username);
      if (existingUser && existingUser.id !== userId) {
        const error = new Error(USERS_MESSAGES.USERNAME_TAKEN);
        error.status = 409;
        throw error;
      }

      validatedData.username = ValidationUtils.sanitizeString(username);
    }

    if (updateData.fullName !== undefined) {
      const fullName = updateData.fullName.trim();
      
      if (fullName.length < USER_VALIDATION.FULLNAME.MIN_LENGTH || 
          fullName.length > USER_VALIDATION.FULLNAME.MAX_LENGTH) {
        const error = new Error(USERS_MESSAGES.INVALID_FULLNAME);
        error.status = 400;
        throw error;
      }

      validatedData.fullName = ValidationUtils.sanitizeString(fullName);
    }

    if (updateData.email !== undefined) {
      const email = updateData.email.trim().toLowerCase();
      
      if (!ValidationUtils.isValidEmail(email)) {
        const error = new Error(USERS_MESSAGES.INVALID_EMAIL_FORMAT);
        error.status = 400;
        throw error;
      }

      validatedData.email = email;
    }

    return validatedData;
  }

  static async getUserPosts(userId, queryParams, currentUser) {
    try {
      console.log('📝 Getting user posts:', { 
        userId, 
        by: currentUser?.userId || 'guest' 
      });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserById(userId);
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const postsResult = await PostsModel.getAllPosts({
        ...queryParams,
        authorId: userId,
        status: 'active'
      });

      console.log('✅ User posts retrieved:', { 
        userId, 
        postsCount: postsResult.posts?.length || 0 
      });

      return postsResult.posts || [];
    } catch (error) {
      console.error('❌ Get user posts error:', error.message);
      throw error;
    }
  }

  static async getUserComments(userId, queryParams, currentUser) {
    try {
      console.log('💬 Getting user comments:', { 
        userId, 
        by: currentUser?.userId || 'guest' 
      });

      if (!ValidationUtils.isValidUUID(userId)) {
        const error = new Error(USERS_MESSAGES.INVALID_USER_ID);
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserById(userId);
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      const commentsResult = await CommentsModel.getUserComments(userId, {
        ...queryParams,
        status: 'active'
      });

      console.log('✅ User comments retrieved:', { 
        userId, 
        commentsCount: commentsResult?.length || 0 
      });

      return commentsResult || [];
    } catch (error) {
      console.error('❌ Get user comments error:', error.message);
      throw error;
    }
  }

  static async changePassword(userId, currentPassword, newPassword, requestingUser) {
    try {
      console.log('🔐 Change password request:', { userId, byUser: requestingUser.userId });

      if (requestingUser.userId !== userId) {
        const error = new Error(USERS_MESSAGES.INSUFFICIENT_PERMISSIONS);
        error.status = 403;
        throw error;
      }

      if (!currentPassword || !newPassword) {
        const error = new Error('Current password and new password are required');
        error.status = 400;
        throw error;
      }

      if (newPassword.length < 6) {
        const error = new Error('New password must be at least 6 characters long');
        error.status = 400;
        throw error;
      }

      if (currentPassword === newPassword) {
        const error = new Error('New password must be different from current password');
        error.status = 400;
        throw error;
      }

      const user = await UsersModel.getUserByIdWithPassword(userId);
      if (!user) {
        const error = new Error(USERS_MESSAGES.USER_NOT_FOUND);
        error.status = 404;
        throw error;
      }

      try {
        await PasswordUtils.comparePasswords(currentPassword, user.password);
      } catch (error) {
        const err = new Error('Current password is incorrect');
        err.status = 401;
        throw err;
      }

      const hashedPassword = await PasswordUtils.hashPassword(newPassword);

      await UsersModel.updatePassword(userId, hashedPassword);

      console.log('✅ Password changed successfully for user:', userId);

      return { message: 'Password changed successfully' };
    } catch (error) {
      console.error('❌ Change password error:', error.message);
      throw error;
    }
  }
}

export default UsersService;
