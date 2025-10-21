import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { createPost } from '../../store/slices/postsSlice.js';
import { fetchCategories } from '../../store/slices/categoriesSlice.js';
import { useToast } from '../../context/ToastContext.jsx';
import Loader from '../../components/common/Loader.jsx';
import './PostCreate.css';

const schema = yup.object({
  title: yup.string().min(10, 'Minimum 10 characters').max(200, 'Maximum 200 characters').required('Title is required'),
  content: yup.string().min(30, 'Minimum 30 characters').required('Content is required'),
  categoryIds: yup.array().min(1, 'Select at least one category').required('Category is required'),
}).required();

const PostCreatePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const { loading, error } = useSelector((state) => state.posts);
  const { categories, loading: categoriesLoading } = useSelector((state) => state.categories);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const { register, handleSubmit, control, formState: { errors }, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      content: '',
      categoryIds: [],
    },
  });

  useEffect(() => {
    dispatch(fetchCategories());
  }, []);

  const handleCategoryToggle = (categoryId) => {
    const newSelected = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];
    
    setSelectedCategories(newSelected);
    setValue('categoryIds', newSelected, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    const result = await dispatch(createPost(data));
    if (!result.error) {
      // Backend возвращает: { success: true, data: post, message }
      // action.payload = весь response
      const newPost = result.payload?.data || result.payload;
      showSuccess('Post created successfully!');
      if (newPost?.id) {
        navigate(`/posts/${newPost.id}`);
      } else {
        console.error('Post created but no ID found:', result.payload);
        // Fallback: редирект на главную
        navigate('/');
      }
    } else {
      showError(result.error?.message || result.payload?.message || 'Failed to create post');
    }
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'code-block': true }],
      ['link', 'image'],
      ['clean']
    ],
  };

  if (categoriesLoading) {
    return <Loader text="Loading..." />;
  }

  return (
    <div className="post-create-page">
      <div className="post-create-container">
        <h1>Create New Post</h1>
        <p className="subtitle">Ask a question or share your knowledge</p>

        <form onSubmit={handleSubmit(onSubmit)} className="post-create-form">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              placeholder="Enter a descriptive title"
              {...register('title')}
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="error-message">{errors.title.message}</span>}
          </div>

          <div className="form-group">
            <label>Content</label>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <ReactQuill
                  theme="snow"
                  value={field.value}
                  onChange={field.onChange}
                  modules={modules}
                  placeholder="Write your post content here..."
                  className={errors.content ? 'error' : ''}
                />
              )}
            />
            {errors.content && <span className="error-message">{errors.content.message}</span>}
          </div>

          <div className="form-group">
            <label>Categories (select at least one)</label>
            <div className="categories-grid">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className={`category-checkbox ${selectedCategories.includes(category.id) ? 'selected' : ''}`}
                  onClick={() => handleCategoryToggle(category.id)}
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category.id)}
                    onChange={() => {}}
                  />
                  <span>{category.title}</span>
                </div>
              ))}
            </div>
            {errors.categoryIds && <span className="error-message">{errors.categoryIds.message}</span>}
          </div>

          {error && <div className="error-message">{error.message || 'Failed to create post'}</div>}

          <div className="form-actions">
            <button type="button" onClick={() => navigate('/')} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Creating...' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostCreatePage;
