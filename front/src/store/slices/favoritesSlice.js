import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import favoritesAPI from '../../api/favorites.api.js';

// Async thunks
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

// Initial state
const initialState = {
  favorites: [],
  favoriteIds: [], // Массив вместо Set
  loading: false,
  error: null,
};

// Slice
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    // Optimistic update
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
    // Fetch favorites
    builder
      .addCase(fetchFavorites.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.loading = false;
        
        console.log('📥 Favorites API FULL response:', JSON.stringify(action.payload, null, 2));
        
        // Структура ответа: { success, message, data: { favorites, pagination, user } }
        const favorites = action.payload?.data?.favorites || [];
        
        console.log('📥 Favorites extracted:', {
          count: favorites.length,
          posts: favorites.map(f => ({ id: f.id, title: f.title }))
        });
        
        // Обновляем state
        state.favorites = favorites;
        state.favoriteIds = favorites.map(f => f.id);
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Toggle favorite
    builder
      .addCase(toggleFavorite.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        state.loading = false;
        const { postId, data } = action.payload;
        
        // Структура: { postId, data: { success, message, data: { action, isFavorite } } }
        const responseData = data?.data;
        const isAdded = responseData?.action === 'added' || responseData?.isFavorite === true;
        
        console.log('⭐ Toggle favorite:', { postId, action: responseData?.action, isAdded });
        
        if (isAdded) {
          // Добавляем только если его там нет
          if (!state.favoriteIds.includes(postId)) {
            state.favoriteIds.push(postId);
          }
          // НЕ добавляем пост в favorites здесь - мы его не знаем
          // Вместо этого будем перезагружать список через fetchFavorites
        } else {
          // Убираем из массива
          state.favoriteIds = state.favoriteIds.filter(id => id !== postId);
          state.favorites = state.favorites.filter(f => f.id !== postId);
        }
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Clear all favorites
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
