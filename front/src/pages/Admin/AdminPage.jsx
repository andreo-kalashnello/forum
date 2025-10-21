import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AdminUsers from './AdminUsers';
import AdminPosts from './AdminPosts';
import AdminCategories from './AdminCategories';
import AdminComments from './AdminComments';
import { UsersIcon, PostsIcon, CategoriesIcon, CommentsIcon } from '../../components/common/Icons';
import './AdminPage.css';

const AdminPage = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  // Проверка роли админа
  if (!user || user.role !== 'admin') {
    return (
      <div className="access-denied">
        <h1>🚫 Access Denied</h1>
        <p>You don't have permission to access this page.</p>
        <p>Only administrators can access the admin panel.</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-sidebar">
        <h2>Admin Panel</h2>
        <nav className="admin-nav">
          <Link 
            to="/admin/users" 
            className={`admin-nav-link ${location.pathname.includes('/admin/users') ? 'active' : ''}`}
          >
            <UsersIcon size={20} />
            <span>Users</span>
          </Link>
          <Link 
            to="/admin/posts" 
            className={`admin-nav-link ${location.pathname.includes('/admin/posts') ? 'active' : ''}`}
          >
            <PostsIcon size={20} />
            <span>Posts</span>
          </Link>
          <Link 
            to="/admin/categories" 
            className={`admin-nav-link ${location.pathname.includes('/admin/categories') ? 'active' : ''}`}
          >
            <CategoriesIcon size={20} />
            <span>Categories</span>
          </Link>
          <Link 
            to="/admin/comments" 
            className={`admin-nav-link ${location.pathname.includes('/admin/comments') ? 'active' : ''}`}
          >
            <CommentsIcon size={20} />
            <span>Comments</span>
          </Link>
        </nav>
      </div>

      <div className="admin-content">
        <Routes>
          <Route index element={<Navigate to="/admin/users" replace />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="comments" element={<AdminComments />} />
          <Route path="*" element={<Navigate to="/admin/users" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminPage;
