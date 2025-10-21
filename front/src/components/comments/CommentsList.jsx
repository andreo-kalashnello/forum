import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPostComments, clearComments, setSortOptions } from '../../store/slices/commentsSlice';
import CommentThread from './CommentThread';
import CommentForm from './CommentForm';
import Loader from '../common/Loader';
import './CommentsList.css';

const CommentsList = ({ postId }) => {
  const dispatch = useDispatch();
  const { comments, loading, sortBy, sortOrder } = useSelector((state) => state.comments);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [editingComment, setEditingComment] = useState(null);

  useEffect(() => {
    if (postId) {
      dispatch(fetchPostComments(postId));
    }

    return () => {
      dispatch(clearComments());
    };
  }, [dispatch, postId]);

  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      // Toggle order if same sort option
      dispatch(setSortOptions({
        sortBy: newSortBy,
        sortOrder: sortOrder === 'desc' ? 'asc' : 'desc',
      }));
    } else {
      // Set new sort option with default order
      dispatch(setSortOptions({
        sortBy: newSortBy,
        sortOrder: 'desc',
      }));
    }
  };

  const handleEdit = (comment) => {
    setEditingComment(comment);
    // Scroll to form
    document.querySelector('.comment-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
  };

  // Sort comments (only root comments)
  const sortedComments = [...comments].sort((a, b) => {
    if (sortBy === 'likes') {
      const aLikes = (a.likesCount || 0) - (a.dislikesCount || 0);
      const bLikes = (b.likesCount || 0) - (b.dislikesCount || 0);
      return sortOrder === 'desc' ? bLikes - aLikes : aLikes - bLikes;
    } else if (sortBy === 'date') {
      const aDate = new Date(a.createdAt);
      const bDate = new Date(b.createdAt);
      return sortOrder === 'desc' ? bDate - aDate : aDate - bDate;
    }
    return 0;
  });

  // Подсчёт общего количества комментариев (включая ответы)
  const countTotalComments = (comments) => {
    let total = comments.length;
    comments.forEach(comment => {
      if (comment.replies && comment.replies.length > 0) {
        total += countTotalComments(comment.replies);
      }
    });
    return total;
  };

  const totalCommentsCount = countTotalComments(comments);

  return (
    <div className="comments-section">
      <div className="comments-header">
        <h2>Comments ({totalCommentsCount})</h2>
        <div className="comments-sort">
          <button
            className={`sort-btn ${sortBy === 'likes' ? 'active' : ''}`}
            onClick={() => handleSortChange('likes')}
          >
            Sort by Likes
            {sortBy === 'likes' && (sortOrder === 'desc' ? ' ↓' : ' ↑')}
          </button>
          <button
            className={`sort-btn ${sortBy === 'date' ? 'active' : ''}`}
            onClick={() => handleSortChange('date')}
          >
            Sort by Date
            {sortBy === 'date' && (sortOrder === 'desc' ? ' ↓' : ' ↑')}
          </button>
        </div>
      </div>

      {isAuthenticated && (
        <CommentForm
          postId={postId}
          editingComment={editingComment}
          onCancelEdit={handleCancelEdit}
        />
      )}

      {loading ? (
        <Loader />
      ) : sortedComments.length > 0 ? (
        <div className="comments-list">
          {sortedComments.map((comment) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              postId={postId}
              level={0}
              onEdit={handleEdit}
            />
          ))}
        </div>
      ) : (
        <div className="no-comments">
          <p>No comments yet. Be the first to comment!</p>
        </div>
      )}
    </div>
  );
};

export default CommentsList;
