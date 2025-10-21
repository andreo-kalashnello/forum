import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteComment } from '../../store/slices/commentsSlice';
import { formatDistanceToNow } from '../../utils/dateUtils';
import { getAvatarUrl } from '../../utils/avatarUtils';
import LikeButton from '../likes/LikeButton';
import './CommentItem.css';

const CommentItem = ({ comment, postId, parentComment, onEdit }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [isDeleting, setIsDeleting] = useState(false);

  const canEdit = isAuthenticated && (user?.id === comment.authorId || user?.role === 'admin');
  const canDelete = isAuthenticated && (user?.id === comment.authorId || user?.role === 'admin');

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await dispatch(deleteComment({ commentId: comment.id, postId })).unwrap();
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('Failed to delete comment');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="comment-item">
      <div className="comment-author">
        <Link to={`/profile/${comment.authorId}`}>
          <img
            src={getAvatarUrl(comment.authorAvatar, comment.authorFullName, comment.authorUsername, 50)}
            alt={comment.authorUsername}
            className="comment-avatar"
          />
        </Link>
        <div className="comment-author-info">
          <div className="comment-author-name-wrapper">
            <Link to={`/profile/${comment.authorId}`} className="comment-author-name">
              {comment.authorFullName || comment.authorUsername}
            </Link>
            {comment.authorRole === 'admin' && (
              <span className="admin-badge">ADMIN</span>
            )}
          </div>
          <span className="comment-date">{formatDistanceToNow(comment.createdAt)}</span>
        </div>
      </div>

      <div className="comment-content">
        {parentComment && (
          <div className="reply-to">
            <Link to={`/profile/${parentComment.authorId}`} className="reply-to-link">
              @{parentComment.authorUsername}
            </Link>
          </div>
        )}
        <p>{comment.content}</p>
      </div>

      <div className="comment-footer">
        <LikeButton
          targetId={comment.id}
          targetType="comment"
          initialLikes={comment.likesCount || 0}
          initialDislikes={comment.dislikesCount || 0}
          authorId={comment.authorId}
        />

        {(canEdit || canDelete) && (
          <div className="comment-actions">
            {canEdit && (
              <button
                className="btn-comment-edit"
                onClick={() => onEdit(comment)}
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                className="btn-comment-delete"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentItem;
