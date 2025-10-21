import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>&copy; 2025 USOF Forum. All rights reserved.</p>
        <div className="footer-links">
          <a href="https://github.com/andreo-kalashnello" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <span>•</span>
          <a href="/api-docs" target="_blank" rel="noopener noreferrer">
            API Docs
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
