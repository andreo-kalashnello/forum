import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createComment, updateComment } from '../../store/slices/commentsSlice';
import './CommentForm.css';

const CommentForm = ({ postId, parentId = null, editingComment, onCancelEdit, onSuccess, onCancel, placeholder }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.comments);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingComment) {
      setContent(editingComment.content);
    } else {
      setContent('');
    }
  }, [editingComment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (content.trim().length < 10) {
      setError('Comment must be at least 10 characters long');
      return;
    }

    if (content.trim().length > 2000) {
      setError('Comment must not exceed 2000 characters');
      return;
    }

    try {
      if (editingComment) {
        // Update existing comment
        await dispatch(
          updateComment({
            commentId: editingComment.id,
            commentData: { content: content.trim() },
          })
        ).unwrap();
        onCancelEdit();
      } else {
        // Create new comment
        await dispatch(
          createComment({
            postId,
            commentData: { 
              content: content.trim(),
              parentId: parentId || undefined,
            },
          })
        ).unwrap();
        setContent('');
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Failed to save comment');
    }
  };

  const handleCancel = () => {
    setContent('');
    setError('');
    if (onCancelEdit) {
      onCancelEdit();
    }
    if (onCancel) {
      onCancel();
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <div className="comment-form-header">
        <h3>{editingComment ? 'Edit Comment' : 'Add Comment'}</h3>
        {editingComment && (
          <button
            type="button"
            className="btn-cancel-edit"
            onClick={handleCancel}
          >
            Cancel
          </button>
        )}
      </div>

      <textarea
        className="comment-textarea"
        placeholder={placeholder || "Write your comment... (minimum 10 characters)"}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        disabled={loading}
      />

      <div className="comment-form-footer">
        <div className="comment-char-count">
          {content.length} / 2000 characters
        </div>
        {error && <div className="comment-error">{error}</div>}
        <button
          type="submit"
          className="btn-submit-comment"
          disabled={loading || content.trim().length < 10}
        >
          {loading ? 'Saving...' : editingComment ? 'Update Comment' : 'Post Comment'}
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
