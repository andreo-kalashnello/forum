import React, { useState } from 'react';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import { ReplyIcon } from '../common/Icons';
import './CommentThread.css';

const CommentThread = ({ comment, postId, level = 0, parentComment = null, onEdit }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showReplies, setShowReplies] = useState(true);

  const hasReplies = comment.replies && comment.replies.length > 0;

  const handleReplySuccess = () => {
    setShowReplyForm(false);
    // Комментарии автоматически обновятся через Redux
  };

  return (
    <div className={`comment-thread level-${level}`}>
      <div className="comment-wrapper">
        <CommentItem 
          comment={comment}
          postId={postId}
          parentComment={parentComment}
          onEdit={onEdit}
        />
        
        <div className="comment-thread-actions">
          <button 
            className="btn-reply"
            onClick={() => setShowReplyForm(!showReplyForm)}
          >
            <ReplyIcon size={16} />
            Reply
          </button>
          
          {hasReplies && (
            <button 
              className="btn-toggle-replies"
              onClick={() => setShowReplies(!showReplies)}
            >
              {showReplies ? '▼' : '▶'} {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
            </button>
          )}
        </div>

        {showReplyForm && (
          <div className="reply-form-container">
            <CommentForm 
              postId={postId}
              parentId={comment.id}
              placeholder={`Reply to @${comment.authorUsername}...`}
              onSuccess={handleReplySuccess}
              onCancel={() => setShowReplyForm(false)}
            />
          </div>
        )}
      </div>

      {hasReplies && showReplies && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              postId={postId}
              level={level + 1}
              parentComment={comment}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentThread;
