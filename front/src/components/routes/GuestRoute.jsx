import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Loader from '../common/Loader';

/**
 * GuestRoute - компонент для защиты страниц которые доступны только НЕавторизованным
 * Если пользователь авторизован - редирект на главную
 * Используется для /login, /register
 */
const GuestRoute = () => {
  const { isAuthenticated, initialCheck } = useSelector((state) => state.auth);

  // Показываем loader пока проверяем токен при старте приложения
  // (чтобы избежать flash of login page для авторизованных)
  if (initialCheck) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh' 
      }}>
        <Loader />
      </div>
    );
  }

  // Если авторизован - редирект на главную
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Если не авторизован - разрешить доступ к guest-страницам
  return <Outlet />;
};

export default GuestRoute;
