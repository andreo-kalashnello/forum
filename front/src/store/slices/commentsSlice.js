import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import commentsAPI from '../../api/comments.api.js';

// Async thunks
export const fetchPostComments = createAsyncThunk(
  'comments/fetchPostComments',
  async (postId, { rejectWithValue }) => {
    try {
      const data = await commentsAPI.getPostComments(postId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createComment = createAsyncThunk(
  'comments/createComment',
  async ({ postId, commentData }, { rejectWithValue, dispatch }) => {
    try {
      const data = await commentsAPI.createComment(postId, commentData);
      // Перезагружаем все комментарии чтобы получить обновлённое дерево
      dispatch(fetchPostComments(postId));
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateComment = createAsyncThunk(
  'comments/updateComment',
  async ({ commentId, commentData, postId }, { rejectWithValue, dispatch }) => {
    try {
      const data = await commentsAPI.updateComment(commentId, commentData);
      // Перезагружаем комментарии для обновления дерева
      if (postId) {
        dispatch(fetchPostComments(postId));
      }
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const deleteComment = createAsyncThunk(
  'comments/deleteComment',
  async ({ commentId, postId }, { rejectWithValue, dispatch }) => {
    try {
      await commentsAPI.deleteComment(commentId);
      // Перезагружаем комментарии для обновления дерева
      if (postId) {
        dispatch(fetchPostComments(postId));
      }
      return commentId;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Initial state
const initialState = {
  comments: [],
  loading: false,
  error: null,
  sortBy: 'likes',
  sortOrder: 'desc',
};

// Slice
const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearComments: (state) => {
      state.comments = [];
    },
    setSortOptions: (state, action) => {
      state.sortBy = action.payload.sortBy || state.sortBy;
      state.sortOrder = action.payload.sortOrder || state.sortOrder;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPostComments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPostComments.fulfilled, (state, action) => {
        state.loading = false;
        if (Array.isArray(action.payload)) {
          state.comments = action.payload;
        } else if (action.payload.data?.comments) {
          state.comments = action.payload.data.comments;
        } else if (action.payload.comments) {
          state.comments = action.payload.comments;
        } else if (action.payload.data) {
          state.comments = action.payload.data;
        } else {
          state.comments = [];
        }
      })
      .addCase(fetchPostComments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.comments = [];
      });

    builder
      .addCase(createComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createComment.fulfilled, (state, action) => {
        state.loading = false;
        const newComment = action.payload.data || action.payload.comment || action.payload;
        state.comments.push(newComment);
      })
      .addCase(createComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(updateComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateComment.fulfilled, (state, action) => {
        state.loading = false;
        const updatedComment = action.payload.data || action.payload.comment || action.payload;
        const index = state.comments.findIndex((c) => c.id === updatedComment.id);
        if (index !== -1) {
          state.comments[index] = updatedComment;
        }
      })
      .addCase(updateComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(deleteComment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        state.loading = false;
        state.comments = state.comments.filter((c) => c.id !== action.payload);
      })
      .addCase(deleteComment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearComments, setSortOptions } = commentsSlice.actions;
export default commentsSlice.reducer;
