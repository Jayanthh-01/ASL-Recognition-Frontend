import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';
import WebSocketTest from '../components/WebSocketTest';

const HomePage = () => {
  return (
    <div className="homepage">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              <span className="gradient-text">SignFlow AI</span>
            </h1>
            <p className="hero-subtitle">
              Real-time sign language interpretation powered by advanced AI
            </p>
            <p className="hero-description">
              Practice sign language with instant feedback or join video calls with live subtitles. 
              Our BiLSTM + Attention neural network provides accurate, real-time interpretation.
            </p>
          </div>

          <div className="hero-features">
            <div className="feature-item">
              <span className="feature-icon">🤖</span>
              <span>AI-Powered Recognition</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <span>Real-time Processing</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <span>95%+ Accuracy</span>
            </div>
          </div>
        </div>
      </div>
      <WebSocketTest />

      {/* Features Section */}
      <div className="features-section">
        <h2 className="section-title">Choose Your Experience</h2>
        
        <div className="features-grid">
          {/* Solo Practice Feature */}
          <div className="feature-card solo-card">
            <div className="card-header">
              <div className="card-icon">🎯</div>
              <h3>Solo Live Practice</h3>
            </div>
            
            <div className="card-content">
              <p className="card-description">
                Practice sign language with real-time AI feedback. Perfect for learning and improving your skills.
              </p>
              
              <div className="card-highlights">
                <div className="highlight-item">
                  <span className="highlight-icon">👋</span>
                  <span>Interactive hand tracking</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-icon">💬</span>
                  <span>Instant word recognition</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-icon">🔊</span>
                  <span>Text-to-speech output</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-icon">⌨️</span>
                  <span>Keyboard shortcuts</span>
                </div>
              </div>
            </div>
            
            <div className="card-footer">
              <Link to="/live-interpretation" className="feature-button solo-button">
                <span className="button-icon">▶️</span>
                <span className="button-text">Start Solo Session</span>
              </Link>
              <div className="card-meta">
                <span className="meta-item">🧠 BiLSTM + Attention</span>
                <span className="meta-item">📊 Real-time Analytics</span>
              </div>
            </div>
          </div>

          {/* Video Call Feature */}
          <div className="feature-card call-card">
            <div className="card-header">
              <div className="card-icon">📹</div>
              <h3>Video Call Integration</h3>
            </div>
            
            <div className="card-content">
              <p className="card-description">
                Join video calls with live sign language subtitles. Communicate seamlessly with everyone.
              </p>
              
              <div className="card-highlights">
                <div className="highlight-item">
                  <span className="highlight-icon">🎥</span>
                  <span>Multi-user video calls</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-icon">📡</span>
                  <span>Live subtitle broadcast</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-icon">✏️</span>
                  <span>Edit before sending</span>
                </div>
                <div className="highlight-item">
                  <span className="highlight-icon">🎬</span>
                  <span>Movie-style subtitles</span>
                </div>
              </div>
            </div>
            
            <div className="card-footer">
              <Link to="/video-call" className="feature-button call-button">
                <span className="button-icon">🚀</span>
                <span className="button-text">Join Video Call</span>
              </Link>
              <div className="card-meta">
                <span className="meta-item">🌐 WebRTC Integration</span>
                <span className="meta-item">⚡ Low Latency</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Section */}
      <div className="technology-section">
        <div className="tech-content">
          <h2 className="section-title">Powered by Advanced AI</h2>
          
          <div className="tech-grid">
            <div className="tech-item">
              <div className="tech-icon">🧠</div>
              <h4>BiLSTM Neural Network</h4>
              <p>Bidirectional LSTM with attention mechanism for superior temporal pattern recognition</p>
            </div>
            
            <div className="tech-item">
              <div className="tech-icon">👁️</div>
              <h4>Computer Vision</h4>
              <p>MediaPipe hand tracking with advanced landmark detection and gesture analysis</p>
            </div>
            
            <div className="tech-item">
              <div className="tech-icon">⚡</div>
              <h4>Real-time Processing</h4>
              <p>WebSocket-based streaming with under 100ms latency for instant feedback</p>
            </div>
            
            <div className="tech-item">
              <div className="tech-icon">🎯</div>
              <h4>High Accuracy</h4>
              <p>95%+ recognition accuracy trained on thousands of sign language samples</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-section">
        <div className="stats-content">
          <h2 className="section-title">Performance Metrics</h2>
          
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-number">95%</div>
              <div className="stat-label">Recognition Accuracy</div>
            </div>
            
            <div className="stat-item">
              <div className="stat-number">&lt;100ms</div>
              <div className="stat-label">Response Time</div>
            </div>
            
            <div className="stat-item">
              <div className="stat-number">1.3M</div>
              <div className="stat-label">Model Parameters</div>
            </div>
            
            <div className="stat-item">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Availability</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="cta-section">
        <div className="cta-content">
          <h2>Ready to Get Started?</h2>
          <p>Choose your preferred way to experience AI-powered sign language interpretation</p>
          
          <div className="cta-buttons">
            <Link to="/live-interpretation" className="cta-button primary">
              🎯 Solo Practice
            </Link>
            <Link to="/video-call" className="cta-button secondary">
              📹 Video Call
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
