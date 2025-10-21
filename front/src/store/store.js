import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import usersReducer from './slices/usersSlice.js';
import postsReducer from './slices/postsSlice.js';
import categoriesReducer from './slices/categoriesSlice.js';
import commentsReducer from './slices/commentsSlice.js';
import likesReducer from './slices/likesSlice.js';
import favoritesReducer from './slices/favoritesSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: usersReducer,
    posts: postsReducer,
    categories: categoriesReducer,
    comments: commentsReducer,
    likes: likesReducer,
    favorites: favoritesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
