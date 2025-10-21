import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite } from '../../store/slices/favoritesSlice';
import './FavoriteButton.css';

const FavoriteButton = ({ postId }) => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { favoriteIds, loading } = useSelector((state) => state.favorites);
  
  const isFavorite = favoriteIds.includes(postId);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      return;
    }

    await dispatch(toggleFavorite(postId));
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <button
      className={`favorite-button ${isFavorite ? 'active' : ''}`}
      onClick={handleToggle}
      disabled={loading}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <span className="favorite-icon">{isFavorite ? '★' : '☆'}</span>
    </button>
  );
};

export default FavoriteButton;
