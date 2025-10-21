import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { login, clearError } from '../../store/slices/authSlice.js';
import { useToast } from '../../context/ToastContext';
import { EyeIcon, EyeOffIcon } from '../../components/common/Icons';
import './Auth.css';

const schema = yup.object({
  usernameOrEmail: yup.string().required('Username or Email is required'),
  password: yup.string().required('Password is required'),
}).required();

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const { showError, showSuccess } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

  // Показываем ошибку через toast и очищаем
  useEffect(() => {
    if (error) {
      const errorMessage = error.message || error.error || 'Invalid username or password';
      showError(errorMessage);
      // Очищаем ошибку после показа
      setTimeout(() => {
        dispatch(clearError());
      }, 100);
    }
  }, [error, showError, dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(login(data));
    if (!result.error) {
      showSuccess('Login successful!');
      navigate('/');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h1>Login</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label htmlFor="usernameOrEmail">Username or Email</label>
            <input
              id="usernameOrEmail"
              type="text"
              placeholder="Enter your username or email"
              {...register('usernameOrEmail')}
              className={errors.usernameOrEmail ? 'error' : ''}
            />
            {errors.usernameOrEmail && <span className="error-message">{errors.usernameOrEmail.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                {...register('password')}
                className={errors.password ? 'error' : ''}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeIcon size={20} /> : <EyeOffIcon size={20} />}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password.message}</span>}
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Loading...' : 'Login'}
          </button>

          <div className="auth-links">
            <Link to="/register">Don't have an account? Register</Link>
            <Link to="/password-reset">Forgot password?</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
