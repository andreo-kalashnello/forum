import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { likePost, likeComment } from '../../store/slices/likesSlice';
import { ThumbUpIcon, ThumbDownIcon } from '../common/Icons';
import './LikeButton.css';

const LikeButton = ({ 
  targetId, 
  targetType,
  initialLikes = 0, 
  initialDislikes = 0,
  authorId, 
  onUpdate 
}) => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { userLikes } = useSelector((state) => state.likes);
  
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [dislikesCount, setDislikesCount] = useState(initialDislikes);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const currentLikeRef = useRef(null);

  const currentLike = isAuthenticated && (targetType === 'post' 
    ? userLikes.posts[targetId] 
    : userLikes.comments[targetId]);
  
  useEffect(() => {
    currentLikeRef.current = currentLike;
  }, [currentLike]);

  const isOwnContent = isAuthenticated && user && authorId && user.id === authorId;

  useEffect(() => {
    setLikesCount(initialLikes);
    setDislikesCount(initialDislikes);
  }, [initialLikes, initialDislikes]);

  const handleLike = async (type) => {
    if (!isAuthenticated) {
      alert('Please login to like/dislike');
      return;
    }

    if (isProcessing) {
      console.log('⏸️ Click blocked - processing');
      return;
    }

    setIsProcessing(true);

    const oldCurrentLike = currentLikeRef.current;
    const oldLikes = likesCount;
    const oldDislikes = dislikesCount;

    console.log('🎯 handleLike called:', { type, oldCurrentLike, targetId, oldLikes, oldDislikes });

    try {
      console.log('🌐 Sending to server:', { type, oldCurrentLike });
      
      const action = targetType === 'post' 
        ? likePost({ postId: targetId, type })
        : likeComment({ commentId: targetId, type });
      
      const result = await dispatch(action).unwrap();
      
      console.log('✅ Server response:', result);
      
      const responseData = result.data?.data;
      
      if (responseData) {
        const serverLikes = responseData.likesCount;
        const serverDislikes = responseData.dislikesCount;
        
        if (serverLikes !== undefined && serverDislikes !== undefined) {
          console.log('📊 Updating from server:', { 
            serverLikes, 
            serverDislikes 
          });
          setLikesCount(serverLikes);
          setDislikesCount(serverDislikes);
        }
        
      }
      
    } catch (error) {
      console.error('❌ Failed to update like:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="like-buttons">
      <button
        className={`like-btn ${currentLike === 'like' ? 'active' : ''} ${isOwnContent ? 'own-content' : ''} ${isProcessing ? 'processing' : ''}`}
        onClick={() => handleLike('like')}
        disabled={!isAuthenticated || isProcessing || isOwnContent}
        title={
          isOwnContent 
            ? 'Cannot like your own content' 
            : currentLike === 'like'
              ? 'Remove like'
              : isAuthenticated 
                ? 'Like' 
                : 'Login to like'
        }
      >
        <span className="like-icon">
          <ThumbUpIcon size={18} filled={currentLike === 'like'} />
        </span>
        <span className="like-count">{likesCount}</span>
      </button>

      <button
        className={`dislike-btn ${currentLike === 'dislike' ? 'active' : ''} ${isOwnContent ? 'own-content' : ''} ${isProcessing ? 'processing' : ''}`}
        onClick={() => handleLike('dislike')}
        disabled={!isAuthenticated || isProcessing || isOwnContent}
        title={
          isOwnContent 
            ? 'Cannot dislike your own content' 
            : currentLike === 'dislike'
              ? 'Remove dislike'
              : isAuthenticated 
                ? 'Dislike' 
                : 'Login to dislike'
        }
      >
        <span className="dislike-icon">
          <ThumbDownIcon size={18} filled={currentLike === 'dislike'} />
        </span>
        <span className="dislike-count">{dislikesCount}</span>
      </button>
    </div>
  );
};

export default LikeButton;
