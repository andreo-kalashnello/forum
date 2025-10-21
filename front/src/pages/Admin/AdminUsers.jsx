import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import usersAPI from '../../api/users.api';
import Loader from '../../components/common/Loader';
import { useToast } from '../../context/ToastContext';
import { UsersIcon, ViewIcon, TrashIcon } from '../../components/common/Icons';
import './AdminUsers.css';

const AdminUsers = () => {
  const dispatch = useDispatch();
  const { showSuccess, showError } = useToast();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    role: '',
    isBlocked: '',
    search: '',
  });

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUsers(filters);
      // Бэкенд возвращает { success: true, data: users, pagination }
      setUsers(response.data || []);
      setPagination(response.pagination || {});
    } catch (err) {
      console.error('Failed to fetch users:', err);
      showError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersAPI.updateUserRole(userId, newRole);
      showSuccess(`User role updated to ${newRole}`);
      fetchUsers();
    } catch (err) {
      showError('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await usersAPI.deleteUser(userId);
      showSuccess('User deleted successfully');
      fetchUsers();
    } catch (err) {
      showError('Failed to delete user');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 1 });
  };

  if (loading && users.length === 0) {
    return <Loader text="Loading users..." />;
  }

  return (
    <div className="admin-users">
      <div className="admin-users-header">
        <h1 className='admin-header-info'>
          <UsersIcon size={28} />
            <span>Manage Users</span>
        </h1>
        <p>Total: {pagination.totalUsers || 0} users</p>
      </div>

      <div className="admin-filters">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search by username or email..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        <div className="filter-controls">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}
            className="filter-select"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={filters.isBlocked}
            onChange={(e) => setFilters({ ...filters, isBlocked: e.target.value, page: 1 })}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="false">Active</option>
            <option value="true">Blocked</option>
          </select>
        </div>
      </div>

      <div className="users-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Full Name</th>
              <th>Role</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Registered</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link to={`/profile/${user.id}`} className="user-link">
                    {user.username}
                  </Link>
                </td>
                <td>{user.email}</td>
                <td>{user.fullName || '-'}</td>
                <td>
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className={`role-select role-${user.role}`}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="rating">{user.rating || 0}</td>
                <td>
                  <span className={`status-badge ${user.isBlocked ? 'blocked' : 'active'}`}>
                    {user.isBlocked ? '🚫 Blocked' : '✅ Active'}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <Link 
                      to={`/profile/${user.id}`}
                      className="btn btn-sm btn-secondary"
                      title="View Profile"
                    >
                      <ViewIcon size={16} />
                    </Link>
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="btn btn-sm btn-danger"
                      title="Delete User"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            disabled={filters.page === 1}
            className="btn btn-secondary"
          >
            ← Previous
          </button>
          <span className="page-info">
            Page {filters.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            disabled={filters.page === pagination.totalPages}
            className="btn btn-secondary"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
