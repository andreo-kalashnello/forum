import { Link } from 'react-router-dom';
import './CategoryCard.css';

const CategoryCard = ({ category }) => {
  console.log('🎴 CategoryCard data:', {
    title: category.title,
    description: category.description,
    hasDescription: !!category.description,
    descriptionLength: category.description?.length
  });

  return (
    <Link to={`/categories/${category.id}`} className="category-card">
      <div className="category-icon">
        <span>{category.title?.[0]?.toUpperCase() || '?'}</span>
      </div>
      
      <div className="category-info">
        <h3 className="category-title">{category.title}</h3>
        {category.description && (
          <p className="category-description">{category.description}</p>
        )}
        {!category.description && (
          <p className="category-description no-description">No description available.</p>
        )}
        <div className="category-stats">
          <span className="stat">
            <strong>{category.postsCount || 0}</strong> posts
          </span>
        </div>
      </div>
    </Link>
  );
};

export default CategoryCard;
