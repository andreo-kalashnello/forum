import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import categoriesAPI from '../../api/categories.api.js';

export const fetchCategories = createAsyncThunk(
  'categories/fetchCategories',
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await categoriesAPI.getCategories(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchCategoryById = createAsyncThunk(
  'categories/fetchCategoryById',
  async (categoryId, { rejectWithValue }) => {
    try {
      const data = await categoriesAPI.getCategoryById(categoryId);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchCategoryPosts = createAsyncThunk(
  'categories/fetchCategoryPosts',
  async ({ categoryId, params }, { rejectWithValue }) => {
    try {
      const data = await categoriesAPI.getCategoryPosts(categoryId, params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const createCategory = createAsyncThunk(
  'categories/createCategory',
  async (categoryData, { rejectWithValue }) => {
    try {
      const data = await categoriesAPI.createCategory(categoryData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  categories: [],
  currentCategory: null,
  categoryPosts: [],
  loading: false,
  error: null,
};

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentCategory: (state) => {
      state.currentCategory = null;
      state.categoryPosts = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch all categories
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        
        // console.log('🔄 Redux: fetchCategories.fulfilled - raw payload:', action.payload);
        
        // Handle different response formats
        if (Array.isArray(action.payload)) {
          state.categories = action.payload;
        } else if (action.payload.data?.categories) {
          state.categories = action.payload.data.categories;
        } else if (action.payload.categories) {
          state.categories = action.payload.categories;
        } else if (action.payload.data) {
          state.categories = action.payload.data;
        } else {
          state.categories = [];
        }
        
        // console.log('🔄 Redux: Categories set to:', state.categories);
        // console.log('🔄 Redux: First category:', state.categories[0]);
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch category by ID
    builder
      .addCase(fetchCategoryById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryById.fulfilled, (state, action) => {
        state.loading = false;
        
        console.log('🔄 Redux: fetchCategoryById.fulfilled - raw payload:', action.payload);
        
        if (action.payload.data?.category) {
          state.currentCategory = action.payload.data.category;
        } else if (action.payload.category) {
          state.currentCategory = action.payload.category;
        } else if (action.payload.data) {
          state.currentCategory = action.payload.data;
        } else {
          state.currentCategory = action.payload;
        }
        
        console.log('🔄 Redux: currentCategory set to:', state.currentCategory);
      })
      .addCase(fetchCategoryById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Fetch category posts
    builder
      .addCase(fetchCategoryPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategoryPosts.fulfilled, (state, action) => {
        state.loading = false;
        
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
        
        state.categoryPosts = posts;
      })
      .addCase(fetchCategoryPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Create category
    builder
      .addCase(createCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.loading = false;
        
        // Add the new category to the list
        let newCategory = null;
        if (action.payload.data?.category) {
          newCategory = action.payload.data.category;
        } else if (action.payload.data) {
          newCategory = action.payload.data;
        } else if (action.payload.category) {
          newCategory = action.payload.category;
        }
        
        if (newCategory) {
          state.categories.unshift(newCategory);
        }
      })
      .addCase(createCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentCategory } = categoriesSlice.actions;
export default categoriesSlice.reducer;
