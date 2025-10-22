import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { updateUserProfile, uploadUserAvatar, fetchUserById } from '../../store/slices/usersSlice';
import { getCurrentUser } from '../../store/slices/authSlice';
import { useToast } from '../../context/ToastContext';
import usersAPI from '../../api/users.api';
import { EyeIcon, EyeOffIcon } from '../../components/common/Icons';
import Loader from '../../components/common/Loader';
import './ProfileEditPage.css';

const schema = yup.object().shape({
  fullName: yup.string().required('Full name is required').min(2, 'Minimum 2 characters'),
  email: yup.string().email('Invalid email').required('Email is required'),
});

const passwordSchema = yup.object().shape({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup.string().min(6, 'Password must be at least 6 characters').required('New password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('newPassword'), null], 'Passwords must match')
    .required('Please confirm your password'),
});

const ProfileEditPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const { showSuccess, showError } = useToast();
  const { user } = useSelector((state) => state.auth);
  const { loading, error } = useSelector((state) => state.users);
  
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
  });

  const { register: registerPassword, handleSubmit: handleSubmitPassword, formState: { errors: passwordErrors }, reset: resetPassword } = useForm({
    resolver: yupResolver(passwordSchema),
  });

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName || '',
        email: user.email || '',
      });
      
      if (user.avatarUrl) {
        const avatarUrl = user.avatarUrl.startsWith('http') 
          ? user.avatarUrl 
          : `http://localhost:5000${user.avatarUrl}`;
        setAvatarPreview(avatarUrl);
      }
    }
  }, [user, reset]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { 
        showError('File size must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        showError('Please select an image file');
        return;
      }

      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;

    setUploadingAvatar(true);
    const formData = new FormData();
    formData.append('avatar', avatarFile);

    try {
      await dispatch(uploadUserAvatar({ userId: user.id, formData })).unwrap();
      await dispatch(getCurrentUser());
      setAvatarFile(null);
      showSuccess('Avatar uploaded successfully!');
    } catch (err) {
      console.error('Avatar upload failed:', err);
      showError('Failed to upload avatar. Please try again.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      await dispatch(updateUserProfile({ userId: user.id, userData: data })).unwrap();
      await dispatch(getCurrentUser()).unwrap();
      
      showSuccess('Profile updated successfully!');
      navigate('/profile/me');
    } catch (err) {
      console.error('Profile update failed:', err);
      showError('Failed to update profile. Please try again.');
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      setChangingPassword(true);
      await usersAPI.changePassword(user.id, data.currentPassword, data.newPassword);
      
      showSuccess('Password changed successfully!');
      resetPassword();
      setShowPasswordSection(false);
    } catch (err) {
      console.error('Password change failed:', err);
      showError(err.response?.data?.message || 'Failed to change password. Please try again.');
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) {
    return <Loader text="Loading..." />;
  }

  return (
    <div className="profile-edit-page">
      <div className="profile-edit-container">
        <h1>Edit Profile</h1>

        <div className="avatar-section">
          <div className="avatar-preview">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar preview" />
            ) : (
              <div className="avatar-placeholder">
                {user.fullName?.[0] || user.username?.[0] || '?'}
              </div>
            )}
          </div>
          
          <div className="avatar-controls">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-secondary"
            >
              Choose Avatar
            </button>
            {avatarFile && (
              <button
                type="button"
                onClick={handleAvatarUpload}
                disabled={uploadingAvatar}
                className="btn btn-primary"
              >
                {uploadingAvatar ? 'Uploading...' : 'Upload'}
              </button>
            )}
          </div>
          <p className="avatar-hint">Max 5MB. Supported formats: JPG, PNG, GIF</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="profile-form">
          {error && (
            <div className="error-message">
              {error.message || 'Failed to update profile'}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              {...register('fullName')}
              className={errors.fullName ? 'error' : ''}
            />
            {errors.fullName && (
              <span className="field-error">{errors.fullName.message}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              {...register('email')}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && (
              <span className="field-error">{errors.email.message}</span>
            )}
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={user.username}
              disabled
              className="disabled"
            />
            <small className="field-hint">Username cannot be changed</small>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/profile/me')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <div className="password-section">
          <div className="section-header">
            <h2>Change Password</h2>
            <button
              type="button"
              onClick={() => setShowPasswordSection(!showPasswordSection)}
              className="btn btn-link"
            >
              {showPasswordSection ? 'Hide' : 'Show'}
            </button>
          </div>

          {showPasswordSection && (
            <form onSubmit={handleSubmitPassword(onPasswordSubmit)} className="password-form">
              <div className="form-group">
                <label htmlFor="currentPassword">Current Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    id="currentPassword"
                    placeholder="Enter current password"
                    {...registerPassword('currentPassword')}
                    className={passwordErrors.currentPassword ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    tabIndex={-1}
                  >
                    {showCurrentPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <span className="field-error">{passwordErrors.currentPassword.message}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    id="newPassword"
                    placeholder="Enter new password"
                    {...registerPassword('newPassword')}
                    className={passwordErrors.newPassword ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <span className="field-error">{passwordErrors.newPassword.message}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    placeholder="Confirm new password"
                    {...registerPassword('confirmPassword')}
                    className={passwordErrors.confirmPassword ? 'error' : ''}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                  </button>
                </div>
                {passwordErrors.confirmPassword && (
                  <span className="field-error">{passwordErrors.confirmPassword.message}</span>
                )}
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => {
                    resetPassword();
                    setShowPasswordSection(false);
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="btn btn-primary"
                >
                  {changingPassword ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileEditPage;
