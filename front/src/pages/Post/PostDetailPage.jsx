import React, { useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPostById, deletePost } from '../../store/slices/postsSlice.js';
import { formatDateTime } from '../../utils/dateUtils.js';
import Loader from '../../components/common/Loader.jsx';
import CommentsList from '../../components/comments/CommentsList.jsx';
import LikeButton from '../../components/likes/LikeButton.jsx';
import FavoriteButton from '../../components/favorites/FavoriteButton.jsx';
import './PostDetail.css';

const PostDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentPost, loading, error } = useSelector((state) => state.posts);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchPostById(id));
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      const result = await dispatch(deletePost(id));
      if (!result.error) {
        navigate('/');
      }
    }
  };

  const canEdit = isAuthenticated && (
    user?.id === currentPost?.authorId || user?.role === 'admin'
  );

  const canDelete = isAuthenticated && (
    user?.id === currentPost?.authorId || user?.role === 'admin'
  );

  if (loading || !currentPost) {
    return <Loader text="Loading post..." />;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error.message || 'Failed to load post'}</p>
        <Link to="/" className="btn btn-primary">Go to Home</Link>
      </div>
    );
  }

  return (
    <div className="post-detail-page">
      <div className="post-detail-container">
        {/* Header with title and actions */}
        <div className="post-header">
          <div className="post-title-wrapper">
            <h1>{currentPost.title}</h1>
            <FavoriteButton postId={currentPost.id} />
          </div>
          {(canEdit || canDelete) && (
            <div className="post-actions">
              {canEdit && (
                <Link to={`/posts/${id}/edit`} className="btn btn-secondary">
                  Edit
                </Link>
              )}
              {canDelete && (
                <button onClick={handleDelete} className="btn btn-danger">
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        {/* Meta information */}
        <div className="post-meta">
          <div className="post-author-info">
            <Link to={`/profile/${currentPost.authorId}`} className="author-link">
              {currentPost.authorUsername || currentPost.authorFullName || 'Anonymous'}
            </Link>
            <span className="post-date">
              asked on {formatDateTime(currentPost.createdAt)}
            </span>
          </div>
          
          <div className="post-stats">
            <LikeButton
              targetId={currentPost.id}
              targetType="post"
              initialLikes={currentPost.likesCount || 0}
              initialDislikes={currentPost.dislikesCount || 0}
              authorId={currentPost.authorId}
            />
            <div className="stat-item">
              <span className="stat-value">{currentPost.commentsCount || 0}</span>
              <span className="stat-label">answers</span>
            </div>
            {/* Views временно отключены - нет в БД
            <div className="stat-item">
              <span className="stat-value">{currentPost.views_count || 0}</span>
              <span className="stat-label">views</span>
            </div>
            */}
          </div>
        </div>

        {/* Categories */}
        {currentPost.categories && currentPost.categories.length > 0 && (
          <div className="post-categories">
            {currentPost.categories.map((category) => (
              <Link
                key={category.id}
                to={`/categories/${category.id}`}
                className="category-tag"
              >
                {category.title}
              </Link>
            ))}
          </div>
        )}

        {/* Content */}
        <div 
          className="post-content"
          dangerouslySetInnerHTML={{ __html: currentPost.content }}
        />

        {/* Comments section */}
        <CommentsList postId={id} />
      </div>
    </div>
  );
};

export default PostDetailPage;
