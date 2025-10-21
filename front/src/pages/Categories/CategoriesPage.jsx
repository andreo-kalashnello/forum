import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories, createCategory } from '../../store/slices/categoriesSlice';
import CategoryCard from '../../components/categories/CategoryCard';
import CreateCategoryModal from '../../components/categories/CreateCategoryModal';
import Loader from '../../components/common/Loader';
import './CategoriesPage.css';

const CategoriesPage = () => {
  const dispatch = useDispatch();
  const { categories, loading, error } = useSelector((state) => state.categories);
  const { user } = useSelector((state) => state.auth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Debug: log categories data
  useEffect(() => {
    if (categories && categories.length > 0) {
      console.log('📋 Categories Page - All categories:', categories);
      console.log('📋 First category:', categories[0]);
    }
  }, [categories]);

  const handleCreateCategory = async (categoryData) => {
    setIsCreating(true);
    try {
      await dispatch(createCategory(categoryData)).unwrap();
      setIsModalOpen(false);
      // Success notification could be added here
      alert('Category created successfully!');
    } catch (error) {
      console.error('Failed to create category:', error);
      alert(error.message || 'Failed to create category');
    } finally {
      setIsCreating(false);
    }
  };

  if (loading && categories.length === 0) {
    return <Loader text="Loading categories..." />;
  }

  return (
    <div className="categories-page">
      <div className="categories-header">
        <div className="categories-header-content">
          <div>
            <h1>All Categories</h1>
            <p className="categories-subtitle">
              Browse posts by category. Select a category to see all related posts.
            </p>
          </div>
          {isAdmin && (
            <button 
              className="btn btn-primary create-category-btn"
              onClick={() => setIsModalOpen(true)}
            >
              + Create Category
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error.message || 'Failed to load categories'}
        </div>
      )}

      {categories.length === 0 && !loading ? (
        <div className="empty-state">
          <p>No categories found.</p>
          {isAdmin && (
            <button 
              className="btn btn-primary"
              onClick={() => setIsModalOpen(true)}
            >
              Create First Category
            </button>
          )}
        </div>
      ) : (
        <div className="categories-grid">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}

      {/* Create Category Modal */}
      <CreateCategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateCategory}
        loading={isCreating}
      />
    </div>
  );
};

export default CategoriesPage;
