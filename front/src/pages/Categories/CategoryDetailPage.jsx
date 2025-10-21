import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategoryById, fetchCategoryPosts, clearCurrentCategory } from '../../store/slices/categoriesSlice';
import PostCard from '../../components/posts/PostCard';
import Loader from '../../components/common/Loader';
import './CategoryDetailPage.css';

const CategoryDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentCategory, categoryPosts, loading, error } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchCategoryById(id));
    dispatch(fetchCategoryPosts({ categoryId: id, params: {} }));

    return () => {
      dispatch(clearCurrentCategory());
    };
  }, [id, dispatch]);

  // Update page title when category loads
  useEffect(() => {
    if (currentCategory?.title) {
      document.title = `${currentCategory.title} - Categories - Forum`;
    }
    return () => {
      document.title = 'Forum';
    };
  }, [currentCategory]);

  // Debug logging
  useEffect(() => {
    if (currentCategory) {
      console.log('📂 Category Detail Page - Category data:', {
        id: currentCategory.id,
        title: currentCategory.title,
        description: currentCategory.description,
        hasDescription: !!currentCategory.description,
        postsCount: currentCategory.postsCount
      });
    }
  }, [currentCategory]);

  if (loading && !currentCategory) {
    return <Loader text="Loading category..." />;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error.message || 'Failed to load category'}</p>
        <Link to="/categories" className="btn btn-primary">Back to Categories</Link>
      </div>
    );
  }

  if (!currentCategory) {
    return (
      <div className="error-container">
        <h2>Category not found</h2>
        <p>This category does not exist.</p>
        <Link to="/categories" className="btn btn-primary">Back to Categories</Link>
      </div>
    );
  }

  return (
    <div className="category-detail-page">
      <div className="category-detail-header">
        <Link to="/categories" className="back-link">
          ← Back to Categories
        </Link>
        
        <div className="category-hero">
          <div className="category-icon-large">
            <span>{currentCategory.title?.[0]?.toUpperCase() || '?'}</span>
          </div>
          
          <div className="category-info">
            <div className="category-header-group">
              <span className="category-label">Category</span>
              <h1 className="category-title-main">{currentCategory.title}</h1>
            </div>
            
            {currentCategory.description ? (
              <p className="category-description">{currentCategory.description}</p>
            ) : (
              <p className="category-description no-description">
                No description available for this category.
              </p>
            )}
            
            <div className="category-meta">
              <span className="meta-item">
                <strong>{categoryPosts.length}</strong> posts in this category
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="category-posts-section">
        {categoryPosts.length === 0 ? (
          <div className="empty-state">
            <p>No posts in this category yet.</p>
            <p>Be the first to create a post!</p>
          </div>
        ) : (
          <div className="posts-list">
            {categoryPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDetailPage;
