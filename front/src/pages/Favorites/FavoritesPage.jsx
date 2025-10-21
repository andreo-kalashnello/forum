import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFavorites, clearAllFavorites } from '../../store/slices/favoritesSlice';
import PostCard from '../../components/posts/PostCard';
import Loader from '../../components/common/Loader';
import './FavoritesPage.css';

const FavoritesPage = () => {
  const dispatch = useDispatch();
  const { favorites, loading, error } = useSelector((state) => state.favorites);

  useEffect(() => {
    console.log('🔄 FavoritesPage mounted, loading favorites...');
    dispatch(fetchFavorites());
  }, [dispatch]); // Загружаем при каждом монтировании страницы

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to remove all favorites?')) {
      await dispatch(clearAllFavorites());
    }
  };

  if (loading && favorites.length === 0) {
    return <Loader />;
  }

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <h1>My Favorites</h1>
        {favorites.length > 0 && (
          <button onClick={handleClearAll} className="btn btn-danger" disabled={loading}>
            Clear All
          </button>
        )}
      </div>

      {error && <div className="error-message">{error.message || error}</div>}

      {favorites.length === 0 && !loading ? (
        <div className="empty-state">
          <p>You haven't added any posts to favorites yet.</p>
          <p>Click the star icon on posts to save them here!</p>
        </div>
      ) : (
        <div className="favorites-list">
          {favorites.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
