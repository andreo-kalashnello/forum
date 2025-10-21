import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { fetchPostById, updatePost } from '../../store/slices/postsSlice.js';
import { fetchCategories } from '../../store/slices/categoriesSlice.js';
import Loader from '../../components/common/Loader.jsx';
import './PostCreate.css';

const schema = yup.object({
  title: yup.string().min(10, 'Minimum 10 characters').max(200, 'Maximum 200 characters').required('Title is required'),
  content: yup.string().min(30, 'Minimum 30 characters').required('Content is required'),
  categoryIds: yup.array().min(1, 'Select at least one category').required('Category is required'),
}).required();

const PostEditPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentPost, loading, error } = useSelector((state) => state.posts);
  const { categories, loading: categoriesLoading } = useSelector((state) => state.categories);
  const { user } = useSelector((state) => state.auth);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const { register, handleSubmit, control, formState: { errors }, setValue, reset } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    dispatch(fetchPostById(id));
    dispatch(fetchCategories());
  }, [id]);

  useEffect(() => {
    if (currentPost) {
      // Check if user can edit
      if (user?.id !== currentPost.authorId && user?.role !== 'admin') {
        navigate(`/posts/${id}`);
        return;
      }

      // Set form values
      reset({
        title: currentPost.title,
        content: currentPost.content,
        categoryIds: currentPost.categories?.map(c => c.id) || [],
      });

      setSelectedCategories(currentPost.categories?.map(c => c.id) || []);
    }
  }, [currentPost, user]);

  const handleCategoryToggle = (categoryId) => {
    const newSelected = selectedCategories.includes(categoryId)
      ? selectedCategories.filter((id) => id !== categoryId)
      : [...selectedCategories, categoryId];
    
    setSelectedCategories(newSelected);
    setValue('categoryIds', newSelected, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    const result = await dispatch(updatePost({ postId: id, postData: data }));
    if (!result.error) {
      navigate(`/posts/${id}`);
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

  if (loading || categoriesLoading || !currentPost) {
    return <Loader text="Loading..." />;
  }

  return (
    <div className="post-create-page">
      <div className="post-create-container">
        <h1>Edit Post</h1>
        <p className="subtitle">Update your post</p>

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

          {error && <div className="error-message">{error.message || 'Failed to update post'}</div>}

          <div className="form-actions">
            <button type="button" onClick={() => navigate(`/posts/${id}`)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary">
              {loading ? 'Updating...' : 'Update Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostEditPage;
