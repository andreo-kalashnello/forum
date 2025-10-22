import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import favoritesAPI from '../../api/favorites.api.js';

export const fetchFavorites = createAsyncThunk(
  'favorites/fetchFavorites',
  async (_, { rejectWithValue }) => {
    try {
      const data = await favoritesAPI.getMyFavorites();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const toggleFavorite = createAsyncThunk(
  'favorites/toggleFavorite',
  async (postId, { rejectWithValue }) => {
    try {
      const data = await favoritesAPI.toggleFavorite(postId);
      return { postId, data };
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const clearAllFavorites = createAsyncThunk(
  'favorites/clearAllFavorites',
  async (_, { rejectWithValue }) => {
    try {
      await favoritesAPI.clearMyFavorites();
      return;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  favorites: [],
  favoriteIds: [], 
  loading: false,
  error: null,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    toggleFavoriteOptimistic: (state, action) => {
      const postId = action.payload;
      if (state.favoriteIds.includes(postId)) {
        state.favoriteIds = state.favoriteIds.filter(id => id !== postId);
        state.favorites = state.favorites.filter(f => f.id !== postId);
      } else {
        state.favoriteIds.push(postId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        
        console.log('📥 Favorites API FULL response:', JSON.stringify(action.payload, null, 2));
        
        const favorites = action.payload?.data?.favorites || [];
        
        console.log('📥 Favorites extracted:', {
          count: favorites.length,
          posts: favorites.map(f => ({ id: f.id, title: f.title }))
        });
        
        state.favorites = favorites;
        state.favoriteIds = favorites.map(f => f.id);
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(toggleFavorite.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        state.loading = false;
        const { postId, data } = action.payload;
        
        const responseData = data?.data;
        const isAdded = responseData?.action === 'added' || responseData?.isFavorite === true;
        
        console.log('⭐ Toggle favorite:', { postId, action: responseData?.action, isAdded });
        
        if (isAdded) {
          if (!state.favoriteIds.includes(postId)) {
            state.favoriteIds.push(postId);
          }
        } else {
          state.favoriteIds = state.favoriteIds.filter(id => id !== postId);
          state.favorites = state.favorites.filter(f => f.id !== postId);
        }
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    builder
      .addCase(clearAllFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearAllFavorites.fulfilled, (state) => {
        state.loading = false;
        state.favorites = [];
        state.favoriteIds = [];
      })
      .addCase(clearAllFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, toggleFavoriteOptimistic } = favoritesSlice.actions;
export default favoritesSlice.reducer;
