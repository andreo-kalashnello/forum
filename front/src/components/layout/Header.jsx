import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice.js';
import './Header.css';

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
    closeMobileMenu();
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-top">
          <Link to="/" className="logo" onClick={closeMobileMenu}>
            <h1>ITchats</h1>
          </Link>

          <button 
            className={`burger-menu ${isMobileMenuOpen ? 'active' : ''}`}
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        <div className={`header-content ${isMobileMenuOpen ? 'mobile-menu-open' : ''}`}>
          <nav className="nav">
            <Link to="/" className="nav-link" onClick={closeMobileMenu}>Home</Link>
            <Link to="/categories" className="nav-link" onClick={closeMobileMenu}>Categories</Link>
            {isAuthenticated && (
              <>
                <Link to="/favorites" className="nav-link" onClick={closeMobileMenu}>Favorites</Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="nav-link" onClick={closeMobileMenu}>Admin</Link>
                )}
              </>
            )}
          </nav>

          <div className="header-actions">
            {isAuthenticated ? (
              <>
                <Link to="/posts/create" className="btn btn-primary" onClick={closeMobileMenu}>
                  Create Post
                </Link>
                <Link to="/profile/me" className="user-info" onClick={closeMobileMenu}>
                  <span className="user-name">{user?.fullName || user?.username}</span>
                  <span className="user-role">({user?.role})</span>
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary" onClick={closeMobileMenu}>Login</Link>
                <Link to="/register" className="btn btn-primary" onClick={closeMobileMenu}>Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
