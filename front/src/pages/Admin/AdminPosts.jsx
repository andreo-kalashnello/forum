import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import postsAPI from '../../api/posts.api';
import Loader from '../../components/common/Loader';
import { useToast } from '../../context/ToastContext';
import { PostsIcon, ViewIcon, TrashIcon } from '../../components/common/Icons';
import './AdminPosts.css';

const AdminPosts = () => {
  const { showSuccess, showError } = useToast();
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    status: '',
    search: '',
  });

  useEffect(() => {
    fetchPosts();
  }, [filters]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getPosts(filters);
      // Бэкенд возвращает { success: true, data: { posts, pagination } }
      setPosts(response.data?.posts || []);
      setPagination(response.data?.pagination || {});
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      showError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (postId, newStatus) => {
    try {
      await postsAPI.updatePostStatus(postId, newStatus);
      showSuccess(`Post status updated to ${newStatus}`);
      fetchPosts();
    } catch (err) {
      showError('Failed to update post status');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await postsAPI.deletePost(postId);
      showSuccess('Post deleted successfully');
      fetchPosts();
    } catch (err) {
      showError('Failed to delete post');
    }
  };

  if (loading && posts.length === 0) {
    return <Loader text="Loading posts..." />;
  }

  return (
    <div className="admin-posts">
      <div className="admin-posts-header">
        <h1 className='admin-header-info'>
          <PostsIcon size={28} />
          <span>Manage Posts</span>
        </h1>
        <p>Total: {pagination.totalPosts || 0} posts</p>
      </div>

      <div className="admin-filters">
        <input
          type="text"
          placeholder="Search posts..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          className="search-input"
        />

        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      <div className="posts-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Status</th>
              <th>Likes</th>
              <th>Comments</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <Link to={`/posts/${post.id}`} className="post-link">
                    {post.title}
                  </Link>
                </td>
                <td>
                  <Link to={`/profile/${post.authorId}`} className="author-link">
                    {post.authorUsername}
                  </Link>
                </td>
                <td>
                  <select
                    value={post.status}
                    onChange={(e) => handleStatusChange(post.id, e.target.value)}
                    className={`status-select status-${post.status}`}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </td>
                <td className="center">{post.likesCount || 0}</td>
                <td className="center">{post.commentsCount || 0}</td>
                <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <Link
                      to={`/posts/${post.id}`}
                      className="btn btn-sm btn-secondary"
                      title="View Post"
                    >
                      <ViewIcon size={16} />
                    </Link>
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="btn btn-sm btn-danger"
                      title="Delete Post"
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

export default AdminPosts;
