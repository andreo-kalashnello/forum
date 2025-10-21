import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import usersAPI from '../../api/users.api.js';

// Async thunks
export const fetchUserById = createAsyncThunk(
  'users/fetchUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const data = await usersAPI.getUserById(userId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'users/updateUserProfile',
  async ({ userId, userData }, { rejectWithValue }) => {
    try {
      const data = await usersAPI.updateUser(userId, userData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const uploadUserAvatar = createAsyncThunk(
  'users/uploadUserAvatar',
  async ({ userId, formData }, { rejectWithValue }) => {
    try {
      const data = await usersAPI.uploadAvatar(userId, formData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchUserPosts = createAsyncThunk(
  'users/fetchUserPosts',
  async ({ userId, params }, { rejectWithValue }) => {
    try {
      const data = await usersAPI.getUserPosts(userId, params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  users: [],
  currentProfile: null, // Profile being viewed
  userPosts: [], // Posts of the profile being viewed
  loading: false,
  error: null,
};

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentProfile: (state) => {
      state.currentProfile = null;
      state.userPosts = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch user by ID
    builder
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        
        console.log('✅ fetchUserById fulfilled, payload:', action.payload);
        
        // Handle nested response
        let user = null;
        if (action.payload.data) {
          // Если data это объект с пользователем
          user = action.payload.data;
        } else if (action.payload.user) {
          user = action.payload.user;
        } else {
          user = action.payload;
        }
        
        console.log('👤 Setting currentProfile to:', user);
        state.currentProfile = user;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Update user profile
    builder
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        
        // Handle nested response
        let updatedUser;
        if (action.payload.data?.user) {
          updatedUser = action.payload.data.user;
        } else if (action.payload.user) {
          updatedUser = action.payload.user;
        } else {
          updatedUser = action.payload;
        }
        
        state.currentProfile = updatedUser;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Upload avatar
    builder
      .addCase(uploadUserAvatar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadUserAvatar.fulfilled, (state, action) => {
        state.loading = false;
        
        // Update avatar in current profile
        if (state.currentProfile) {
          const avatarUrl = action.payload.data?.avatarUrl || action.payload.avatarUrl;
          if (avatarUrl) {
            state.currentProfile.avatarUrl = avatarUrl;
          }
        }
      })
      .addCase(uploadUserAvatar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch user posts
    builder
      .addCase(fetchUserPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.loading = false;
        
        console.log('✅ fetchUserPosts fulfilled, payload:', action.payload);
        
        // Handle nested response
        let posts = [];
        if (Array.isArray(action.payload)) {
          posts = action.payload;
        } else if (action.payload.data?.posts) {
          posts = action.payload.data.posts;
        } else if (action.payload.posts) {
          posts = action.payload.posts;
        } else if (action.payload.data) {
          posts = Array.isArray(action.payload.data) ? action.payload.data : [];
        }
        
        console.log('📝 Setting userPosts to:', posts.length, 'posts');
        state.userPosts = posts;
      })
      .addCase(fetchUserPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentProfile } = usersSlice.actions;
export default usersSlice.reducer;
