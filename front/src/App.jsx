import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentUser, setInitialCheckDone } from './store/slices/authSlice';
import { fetchFavorites } from './store/slices/favoritesSlice';
import { fetchUserLikes } from './store/slices/likesSlice';

import Layout from './components/layout/Layout.jsx';

import HomePage from './pages/Home/HomePage.jsx';
import LoginPage from './pages/Auth/LoginPage.jsx';
import RegisterPage from './pages/Auth/RegisterPage.jsx';
import PasswordResetPage from './pages/Auth/PasswordResetPage.jsx';
import PasswordResetConfirmPage from './pages/Auth/PasswordResetConfirmPage.jsx';
import PostDetailPage from './pages/Post/PostDetailPage.jsx';
import PostCreatePage from './pages/Post/PostCreatePage.jsx';
import PostEditPage from './pages/Post/PostEditPage.jsx';
import ProfilePage from './pages/Profile/ProfilePage.jsx';
import ProfileEditPage from './pages/Profile/ProfileEditPage.jsx';
import CategoriesPage from './pages/Categories/CategoriesPage.jsx';
import CategoryDetailPage from './pages/Categories/CategoryDetailPage.jsx';
import FavoritesPage from './pages/Favorites/FavoritesPage.jsx';
import AdminPage from './pages/Admin/AdminPage.jsx';
import NotFoundPage from './pages/NotFound/NotFoundPage.jsx';

import PrivateRoute from './components/routes/PrivateRoute.jsx';
import AdminRoute from './components/routes/AdminRoute.jsx';
import GuestRoute from './components/routes/GuestRoute.jsx';

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      dispatch(getCurrentUser());
    } else {
      dispatch(setInitialCheckDone());
    }
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchFavorites());
      dispatch(fetchUserLikes());
    }
  }, [isAuthenticated, dispatch]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
        
        <Route path="password-reset" element={<PasswordResetPage />} />
        <Route path="password-reset/:token" element={<PasswordResetConfirmPage />} />
        
        <Route path="posts/:id" element={<PostDetailPage />} />
        
        <Route path="profile/:id" element={<ProfilePage />} />
        
        <Route element={<PrivateRoute />}>
          <Route path="posts/create" element={<PostCreatePage />} />
          <Route path="posts/:id/edit" element={<PostEditPage />} />
          <Route path="profile/me" element={<ProfilePage isCurrentUser={true} />} />
          <Route path="profile/edit" element={<ProfileEditPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
        </Route>
        
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="categories/:id" element={<CategoryDetailPage />} />
        
        <Route element={<AdminRoute />}>
          <Route path="admin/*" element={<AdminPage />} />
        </Route>
        
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
