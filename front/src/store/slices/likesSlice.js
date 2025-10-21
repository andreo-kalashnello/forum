import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import likesAPI from '../../api/likes.api.js';
import { logout } from './authSlice.js';

// Async thunks for Posts
export const likePost = createAsyncThunk(
  'likes/likePost',
  async ({ postId, type }, { rejectWithValue }) => {
    try {
      const data = await likesAPI.likePost(postId, type);
      return { postId, type, data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getPostLikes = createAsyncThunk(
  'likes/getPostLikes',
  async (postId, { rejectWithValue }) => {
    try {
      const data = await likesAPI.getPostLikes(postId);
      return { postId, data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Async thunks for Comments
export const likeComment = createAsyncThunk(
  'likes/likeComment',
  async ({ commentId, type }, { rejectWithValue }) => {
    try {
      const data = await likesAPI.likeComment(commentId, type);
      return { commentId, type, data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const getCommentLikes = createAsyncThunk(
  'likes/getCommentLikes',
  async (commentId, { rejectWithValue }) => {
    try {
      const data = await likesAPI.getCommentLikes(commentId);
      return { commentId, data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Get user's likes
export const getUserLikes = createAsyncThunk(
  'likes/getUserLikes',
  async (_, { rejectWithValue }) => {
    try {
      const data = await likesAPI.getUserLikes();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Fetch current user's likes map
export const fetchUserLikes = createAsyncThunk(
  'likes/fetchUserLikes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await likesAPI.getMyLikes();
      return response.data || response;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Initial state
const initialState = {
  userLikes: {
    posts: {},
    comments: {},
  },
  loading: false,
  error: null,
};

// Slice
const likesSlice = createSlice({
  name: 'likes',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setPostLike: (state, action) => {
      const { postId, type } = action.payload;
      if (type === null) {
        delete state.userLikes.posts[postId];
      } else {
        state.userLikes.posts[postId] = type;
      }
    },
    setCommentLike: (state, action) => {
      const { commentId, type } = action.payload;
      if (type === null) {
        delete state.userLikes.comments[commentId];
      } else {
        state.userLikes.comments[commentId] = type;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(likePost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(likePost.fulfilled, (state, action) => {
        state.loading = false;
        const { postId, data } = action.payload;
        
        // data содержит весь ответ сервера: { success, message, data: { action, like, ... } }
        const responseData = data?.data;
        
        // Определяем состояние лайка из ответа сервера
        if (responseData?.action === 'removed') {
          // Лайк был убран
          delete state.userLikes.posts[postId];
        } else if (responseData?.like?.type) {
          // Лайк был создан или обновлён
          state.userLikes.posts[postId] = responseData.like.type;
        }
      })
      .addCase(likePost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(getPostLikes.fulfilled, (state, action) => {
        // Store likes info if needed
      });

    builder
      .addCase(likeComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(likeComment.fulfilled, (state, action) => {
        state.loading = false;
        const { commentId, data } = action.payload;
        
        // data содержит весь ответ сервера: { success, message, data: { action, like, ... } }
        const responseData = data?.data;
        
        // Определяем состояние лайка из ответа сервера
        if (responseData?.action === 'removed') {
          // Лайк был убран
          delete state.userLikes.comments[commentId];
        } else if (responseData?.like?.type) {
          // Лайк был создан или обновлён
          state.userLikes.comments[commentId] = responseData.like.type;
        }
      })
      .addCase(likeComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(getCommentLikes.fulfilled, (state, action) => {
        // Store likes info if needed
      });

    builder
      .addCase(getUserLikes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserLikes.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload.data || action.payload;
        
        if (data.posts) {
          state.userLikes.posts = data.posts;
        }
        if (data.comments) {
          state.userLikes.comments = data.comments;
        }
      })
      .addCase(getUserLikes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(fetchUserLikes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserLikes.fulfilled, (state, action) => {
        state.loading = false;
        const data = action.payload;
        
        console.log('📥 Fetched user likes:', data);
        
        // Обновляем словарь лайков из бэкенда
        if (data.posts) {
          state.userLikes.posts = data.posts;
        }
        if (data.comments) {
          state.userLikes.comments = data.comments;
        }
      })
      .addCase(fetchUserLikes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.error('❌ Failed to fetch user likes:', action.payload);
      });
    
    // Clear likes on logout
    builder.addCase(logout.fulfilled, (state) => {
      state.userLikes = {
        posts: {},
        comments: {},
      };
      state.loading = false;
      state.error = null;
    });
  },
});

export const { clearError, setPostLike, setCommentLike } = likesSlice.actions;
export default likesSlice.reducer;
