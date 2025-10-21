import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts, setFilters } from '../../store/slices/postsSlice.js';
import PostCard from '../../components/posts/PostCard.jsx';
import PostFilters from '../../components/posts/PostFilters.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Loader from '../../components/common/Loader.jsx';
import './HomePage.css';

const HomePage = () => {
  const dispatch = useDispatch();
  const { posts, loading, error, pagination, filters } = useSelector((state) => state.posts);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadPosts();
  }, [currentPage, filters]);

  const loadPosts = () => {
    const params = {
      page: currentPage,
      limit: 10,
      sortBy: filters.sort,
      sortOrder: filters.order,
      ...(filters.categoryId && { categoryId: filters.categoryId }),
      ...(filters.status && { status: filters.status }),
    };
    dispatch(fetchPosts(params));
  };

  const handleFilterChange = (newFilters) => {
    dispatch(setFilters(newFilters));
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const postsList = Array.isArray(posts) ? posts : [];

  if (loading && postsList.length === 0) {
    return <Loader />;
  }

  return (
    <div className="home-page">
      <div className="home-header">
        <h1>Forum Posts</h1>
        <p>Discover and share knowledge with the community</p>
      </div>

      <PostFilters filters={filters} onFilterChange={handleFilterChange} />

      {error && <div className="error-message">{error.message || 'Failed to load posts'}</div>}

      {postsList.length === 0 && !loading ? (
        <div className="no-posts">
          <p>No posts found. Be the first to create one!</p>
        </div>
      ) : (
        <>
          <div className="posts-list">
            {postsList.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
