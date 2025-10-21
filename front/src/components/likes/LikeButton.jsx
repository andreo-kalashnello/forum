import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { likePost, likeComment } from '../../store/slices/likesSlice';
import { ThumbUpIcon, ThumbDownIcon } from '../common/Icons';
import './LikeButton.css';

const LikeButton = ({ 
  targetId, 
  targetType, // 'post' or 'comment'
  initialLikes = 0, 
  initialDislikes = 0,
  authorId, // ID автора поста/комментария
  onUpdate // callback to update parent component
}) => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { userLikes } = useSelector((state) => state.likes);
  
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [dislikesCount, setDislikesCount] = useState(initialDislikes);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Используем ref для отслеживания текущего состояния лайка
  const currentLikeRef = useRef(null);

  // Get current user's like status (only if authenticated)
  const currentLike = isAuthenticated && (targetType === 'post' 
    ? userLikes.posts[targetId] 
    : userLikes.comments[targetId]);
  
  // Обновляем ref при изменении currentLike из Redux
  useEffect(() => {
    currentLikeRef.current = currentLike;
  }, [currentLike]);

  // Проверяем, является ли текущий пользователь автором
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

    // СТРОГАЯ блокировка - не даём кликать пока идёт запрос
    if (isProcessing) {
      console.log('⏸️ Click blocked - processing');
      return;
    }

    setIsProcessing(true);

    // Используем ref для получения АКТУАЛЬНОГО состояния
    const oldCurrentLike = currentLikeRef.current;
    const oldLikes = likesCount;
    const oldDislikes = dislikesCount;

    console.log('🎯 handleLike called:', { type, oldCurrentLike, targetId, oldLikes, oldDislikes });

    try {
      // Отправляем тип который пользователь кликнул
      console.log('🌐 Sending to server:', { type, oldCurrentLike });
      
      const action = targetType === 'post' 
        ? likePost({ postId: targetId, type })
        : likeComment({ commentId: targetId, type });
      
      const result = await dispatch(action).unwrap();
      
      console.log('✅ Server response:', result);
      
      // Обновляем счётчики ТОЛЬКО из ответа сервера (это единственный источник правды!)
      // result = { postId, type, data: { success, message, data: { action, like, likesCount, dislikesCount } } }
      const responseData = result.data?.data; // Вложенный data
      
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
        
        // Redux обновится автоматически через fulfilled
        // useEffect подхватит изменение currentLike и обновит currentLikeRef
      }
      
    } catch (error) {
      console.error('❌ Failed to update like:', error);
      // При ошибке не нужно откатывать, т.к. мы не делали оптимистичное обновление
    } finally {
      setIsProcessing(false);
    }
  };

  // Логируем текущее состояние для отладки
  // console.log(`🔍 LikeButton state for ${targetId}:`, {
  //   currentLike,
  //   currentLikeRef: currentLikeRef.current,
  //   likesCount,
  //   dislikesCount,
  //   isActive: currentLike === 'like'
  // });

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
