// src/pages/HomePage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const HomePage = () => {
  return (
    <div className="home-container">
      {/* --- Section 1: Hero Introduction --- */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to SignFlow AI</h1>
          <p className="hero-subtitle">
            Bridging communication gaps with real-time sign language interpretation. 
            Choose a service below to get started.
          </p>
        </div>
      </section>

      {/* --- Section 2: Features --- */}
      <section className="features-section">
        <h2>Our Services</h2>
        <div className="features-grid">
          
          {/* Feature Card 1: Video Call */}
          <div className="feature-card">
            <h3>Multi-User Video Call</h3>
            <p>Join a live video conference with real-time interpretation and captions for all participants.</p>
            <Link to="/videocall" className="feature-button">Start a Call</Link>
          </div>

          {/* Feature Card 2: Live Interpretation */}
          <div className="feature-card">
            <h3>Solo Live Interpretation</h3>
            <p>Practice your signing with our single-user live interpretation tool. Perfect for learning and feedback.</p>
            <Link to="/live" className="feature-button">Start Live Session</Link>
          </div>

          {/* Feature Card 3: Video Upload */}
          <div className="feature-card">
            <h3>Upload & Interpret</h3>
            <p>Have a pre-recorded video? Upload it here and receive a full interpretation with captions.</p>
            <Link to="/upload" className="feature-button">Upload a Video</Link>
          </div>

        </div>
      </section>
    </div>
  );
};

export default HomePage;