import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../../store/slices/categoriesSlice.js';
import './PostFilters.css';

const PostFilters = ({ filters, onFilterChange }) => {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.categories);
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCategories());
  }, []);

  const handleSortChange = (e) => {
    onFilterChange({ ...filters, sort: e.target.value });
  };

  const handleOrderChange = (e) => {
    onFilterChange({ ...filters, order: e.target.value });
  };

  const handleCategoryChange = (e) => {
    onFilterChange({ ...filters, categoryId: e.target.value || null });
  };

  const handleStatusChange = (e) => {
    onFilterChange({ ...filters, status: e.target.value || null });
  };

  // Ensure categories is always an array
  const categoriesList = Array.isArray(categories) ? categories : [];

  return (
    <div className="post-filters">
      <div className="filter-group">
        <label htmlFor="sort">Sort by:</label>
        <select id="sort" value={filters.sort} onChange={handleSortChange}>
          <option value="createdAt">Date</option>
          <option value="title">Title</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="order">Order:</label>
        <select id="order" value={filters.order} onChange={handleOrderChange}>
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="category">Category:</label>
        <select id="category" value={filters.categoryId || ''} onChange={handleCategoryChange}>
          <option value="">All categories</option>
          {categoriesList.map((category) => (
            <option key={category.id} value={category.id}>
              {category.title}
            </option>
          ))}
        </select>
      </div>

      {isAuthenticated && user?.role === 'admin' && (
        <div className="filter-group">
          <label htmlFor="status">Status:</label>
          <select id="status" value={filters.status || ''} onChange={handleStatusChange}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default PostFilters;
