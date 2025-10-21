import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import usersAPI from '../../api/users.api';
import postsAPI from '../../api/posts.api';
import categoriesAPI from '../../api/categories.api';
import commentsAPI from '../../api/comments.api';
import Loader from '../../components/common/Loader';
import { UsersIcon, PostsIcon, CategoriesIcon, CommentsIcon, DashboardIcon } from '../../components/common/Icons';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Запрашиваем статистику со всех модулей
      const [usersData, postsData, categoriesData, commentsData] = await Promise.all([
        usersAPI.getUsersStats(),
        postsAPI.getPosts({ limit: 1 }), // Получаем один пост для pagination info
        categoriesAPI.getCategories(),
        commentsAPI.getComments({ limit: 1 })
      ]);

      setStats({
        totalUsers: usersData.data?.totalUsers || 0,
        totalPosts: postsData.pagination?.totalPosts || 0,
        totalCategories: categoriesData.data?.length || 0,
        totalComments: commentsData.pagination?.totalComments || 0,
      });

      setError(null);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="Loading statistics..." />;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchStats} className="btn btn-primary">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <h1>
        <DashboardIcon size={28} />
        Dashboard
      </h1>
      <p className="dashboard-subtitle">Overview of your forum statistics</p>

      <div className="stats-grid">
        <div className="stat-card users">
          <div className="stat-icon">
            <UsersIcon size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card posts">
          <div className="stat-icon">
            <PostsIcon size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalPosts}</h3>
            <p>Total Posts</p>
          </div>
        </div>

        <div className="stat-card categories">
          <div className="stat-icon">
            <CategoriesIcon size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalCategories}</h3>
            <p>Total Categories</p>
          </div>
        </div>

        <div className="stat-card comments">
          <div className="stat-icon">
            <CommentsIcon size={24} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalComments}</h3>
            <p>Total Comments</p>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <a href="/admin/users" className="action-card">
            <span className="action-icon">
              <UsersIcon size={18} />
            </span>
            <span className="action-text">Manage Users</span>
          </a>
          <a href="/admin/posts" className="action-card">
            <span className="action-icon">
              <PostsIcon size={18} />
            </span>
            <span className="action-text">Manage Posts</span>
          </a>
          <a href="/admin/categories" className="action-card">
            <span className="action-icon">
              <CategoriesIcon size={18} />
            </span>
            <span className="action-text">Manage Categories</span>
          </a>
          <a href="/admin/comments" className="action-card">
            <span className="action-icon">
              <CommentsIcon size={18} />
            </span>
            <span className="action-text">Manage Comments</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
