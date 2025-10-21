import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from '../../utils/dateUtils.js';
import LikeButton from '../likes/LikeButton.jsx';
import FavoriteButton from '../favorites/FavoriteButton.jsx';
import './PostCard.css';

const PostCard = ({ post }) => {
  const stripHtml = (html) => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const getExcerpt = (content, maxLength = 200) => {
    const text = stripHtml(content);
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className="post-card">
      <div className="post-card-stats">
        <LikeButton
          targetId={post.id}
          targetType="post"
          initialLikes={post.likesCount || 0}
          initialDislikes={post.dislikesCount || 0}
          authorId={post.authorId}
        />
        <div className="stat">
          <span className="stat-value">{post.commentsCount || 0}</span>
          <span className="stat-label">answers</span>
        </div>
      </div>

      <div className="post-card-content">
        <div className="post-card-header">
          <Link to={`/posts/${post.id}`} className="post-card-title">
            <h3>{post.title}</h3>
          </Link>
          <FavoriteButton postId={post.id} />
        </div>

        <p className="post-card-excerpt">{getExcerpt(post.content)}</p>

        <div className="post-card-meta">
          <div className="post-categories">
            {post.categories && post.categories.slice(0, 3).map((category) => (
              <Link
                key={category.id}
                to={`/categories/${category.id}`}
                className="category-tag"
              >
                {category.title}
              </Link>
            ))}
          </div>

          <div className="post-author">
            <Link to={`/profile/${post.authorId}`} className="author-link">
              {post.authorUsername || post.authorFullName || 'Anonymous'}
            </Link>
            <span className="post-date">
              asked {formatDistanceToNow(post.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
