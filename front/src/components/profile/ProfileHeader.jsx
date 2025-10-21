import { Link } from 'react-router-dom';
import { formatDateTime } from '../../utils/dateUtils';
import { getAvatarUrl } from '../../utils/avatarUtils';
import './ProfileHeader.css';

const ProfileHeader = ({ user, isOwner }) => {
  console.log('🎨 ProfileHeader rendering with user:', user);

  if (!user) {
    return <div>Loading user data...</div>;
  }

  const getRoleBadgeClass = () => {
    switch (user.role) {
      case 'admin':
        return 'role-badge admin';
      case 'user':
      default:
        return 'role-badge user';
    }
  };

  return (
    <div className="profile-header">
      <div className="profile-avatar-section">
        <img 
          src={getAvatarUrl(user.avatarUrl, user.fullName, user.username, 150)} 
          alt={user.fullName || user.username || 'User'}
          className="profile-avatar"
        />
        {isOwner && (
          <Link to="/profile/edit" className="btn btn-secondary edit-profile-btn">
            Edit Profile
          </Link>
        )}
      </div>

      <div className="profile-info-section">
        <div className="profile-title">
          <h1>{user.fullName || user.username || 'Unknown User'}</h1>
          <span className={getRoleBadgeClass()}>
            {user.role || 'user'}
          </span>
        </div>

        <div className="profile-meta">
          <div className="profile-username">@{user.username || 'unknown'}</div>
          {user.email && <div className="profile-email">{user.email}</div>}
          <div className="profile-joined">
            Member since {user.createdAt ? formatDateTime(user.createdAt) : 'Unknown'}
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat-box">
            <span className="stat-value">{user.rating || 0}</span>
            <span className="stat-label">Rating</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{user.postsCount || 0}</span>
            <span className="stat-label">Posts</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{user.commentsCount || 0}</span>
            <span className="stat-label">Comments</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
