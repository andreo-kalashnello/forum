import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserById, fetchUserPosts, clearCurrentProfile } from '../../store/slices/usersSlice';
import ProfileHeader from '../../components/profile/ProfileHeader';
import PostCard from '../../components/posts/PostCard';
import Loader from '../../components/common/Loader';
import './ProfilePage.css';

const ProfilePage = ({ isCurrentUser = false }) => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { currentProfile, userPosts, loading, error } = useSelector((state) => state.users);

  const userId = isCurrentUser ? currentUser?.id : id;
  const isOwner = isCurrentUser || currentUser?.id === id;

  useEffect(() => {
    if (userId) {
      console.log('🔍 ProfilePage fetching user:', { userId, isCurrentUser });
      dispatch(fetchUserById(userId));
      dispatch(fetchUserPosts({ userId, params: {} }));
    }

    return () => {
      dispatch(clearCurrentProfile());
    };
  }, [userId, dispatch]);

  useEffect(() => {
    if (currentProfile) {
      console.log('👤 Current profile loaded:', currentProfile);
    }
  }, [currentProfile]);

  if (loading && !currentProfile) {
    return <Loader text="Loading profile..." />;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error.message || 'Failed to load profile'}</p>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="error-container">
        <h2>User not found</h2>
        <p>This user does not exist.</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <ProfileHeader user={currentProfile} isOwner={isOwner} />

      <div className="profile-content">
        <div className="profile-posts-section">
          <h2>{isOwner ? 'My Posts' : `${currentProfile.fullName || currentProfile.username}'s Posts`}</h2>
          
          {userPosts.length === 0 ? (
            <div className="empty-state">
              <p>{isOwner ? "You haven't created any posts yet." : "This user hasn't created any posts yet."}</p>
            </div>
          ) : (
            <div className="posts-list">
              {userPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
