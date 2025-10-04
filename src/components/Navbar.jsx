import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Link to="/" className="brand-link">
            <span className="brand-icon">🤟</span>
            <span className="brand-text">SignFlow AI</span>
          </Link>
        </div>

        <div className="navbar-nav">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Home
          </Link>
          <Link 
            to="/live-interpretation" 
            className={`nav-link ${location.pathname === '/live-interpretation' ? 'active' : ''}`}
          >
            Solo Practice
          </Link>
          <Link 
            to="/video-call" 
            className={`nav-link ${location.pathname === '/video-call' ? 'active' : ''}`}
          >
            Video Call
          </Link>
        </div>

        <div className="navbar-status">
          <div className="status-indicator">
            <span className="status-dot"></span>
            <span className="status-text">AI Ready</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
