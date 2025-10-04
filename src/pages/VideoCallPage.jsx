import React, { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { useCamera } from '../hooks/useCamera';
import './VideoCallPage.css';

const VideoCallPage = () => {
  const [sessionId] = useState(() => `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [callId] = useState(() => `call_${Date.now()}`);
  const [showPredictionBar, setShowPredictionBar] = useState(false);
  const [subtitleHistory, setSubtitleHistory] = useState([]);

  // WebSocket connection for sign language interpretation
  const {
    isConnected,
    detectedWords,
    finalSentence,
    error,
    startSession,
    stopSession,
    sendVideoFrame,
    deleteLastWord,
    completeSentence
  } = useWebSocket(sessionId);

  // Camera for sign language capture (small overlay)
  const {
    videoRef,
    canvasRef,
    isStreaming,
    error: cameraError,
    startCamera,
    stopCamera
  } = useCamera(sendVideoFrame);

  // Keyboard event handling
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isStreaming) return;

      if (event.key === 'Backspace') {
        event.preventDefault();
        deleteLastWord();
        console.log('🗑️ Deleted last word in video call');
      } else if (event.key === 'Enter') {
        event.preventDefault();
        completeSentence();
        console.log('✅ Broadcasting sentence to call participants');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStreaming, deleteLastWord, completeSentence]);

  // Handle subtitle updates
  useEffect(() => {
    if (finalSentence) {
      const newSubtitle = {
        id: Date.now(),
        text: finalSentence,
        timestamp: new Date().toLocaleTimeString()
      };
      
      setSubtitleHistory(prev => [...prev.slice(-4), newSubtitle]); // Keep last 5 subtitles
      
      // Auto-hide subtitle after 5 seconds
      setTimeout(() => {
        setSubtitleHistory(prev => prev.filter(sub => sub.id !== newSubtitle.id));
      }, 5000);
    }
  }, [finalSentence]);

  const handleStartStopInterpretation = async () => {
    if (!isStreaming) {
      console.log('🎬 Starting sign language interpretation in video call...');
      setShowPredictionBar(true);
      await startCamera();
      startSession('video_call', callId);
    } else {
      console.log('⏹️ Stopping sign language interpretation...');
      setShowPredictionBar(false);
      stopCamera();
      stopSession();
    }
  };

  const handleBroadcastSentence = () => {
    if (detectedWords.length > 0) {
      console.log('📡 Broadcasting sentence to all call participants');
      completeSentence();
    }
  };

  return (
    <div className="video-call-page">
      {/* Main Video Call Interface (MiroTalk) */}
      <div className="video-call-container">
        <iframe
          src="https://mirotalk.up.railway.app/"
          className="video-call-iframe"
          allow="camera; microphone; fullscreen; speaker; display-capture"
          title="Video Call Interface"
        />
      </div>

      {/* Sign Language Interpretation Overlay Controls */}
      <div className="interpretation-overlay">
        {/* Top-right Control Button */}
        <div className="top-controls">
          <button
            className={`interpretation-toggle ${isStreaming ? 'active' : 'inactive'}`}
            onClick={handleStartStopInterpretation}
            title={isStreaming ? 'Stop Sign Language Interpretation' : 'Start Sign Language Interpretation'}
          >
            <span className="toggle-icon">
              {isStreaming ? '⏹️' : '🤟'}
            </span>
            <span className="toggle-text">
              {isStreaming ? 'Stop Interpretation' : 'Start Interpretation'}
            </span>
            {isConnected && <span className="connection-dot"></span>}
          </button>
        </div>

        {/* Small Video Preview for Sign Language */}
        {isStreaming && (
          <div className="sign-preview-container">
            <div className="preview-header">
              <span>🤟 Your Signs</span>
              <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
                {isConnected ? '🟢' : '🔴'}
              </span>
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="sign-preview-video"
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            
            {/* Mini word counter */}
            <div className="preview-stats">
              <span className="word-count">{detectedWords.length} words</span>
            </div>
          </div>
        )}

        {/* Prediction Bar (Bottom) */}
        {showPredictionBar && (
          <div className="prediction-bar-container">
            <div className="prediction-bar">
              <div className="bar-header">
                <span className="bar-title">🎯 Detected Signs</span>
                <div className="bar-actions">
                  <button
                    className="broadcast-btn"
                    onClick={handleBroadcastSentence}
                    disabled={detectedWords.length === 0}
                    title="Press Enter to broadcast"
                  >
                    📡 Broadcast ({detectedWords.length})
                  </button>
                </div>
              </div>

              <div className="word-tokens-container">
                {detectedWords.length > 0 ? (
                  <div className="word-tokens-scroll">
                    {detectedWords.map((word, index) => (
                      <span key={`${word}-${index}`} className="word-token">
                        {word}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="prediction-placeholder">
                    <span>Start signing to see predictions...</span>
                  </div>
                )}
              </div>

              <div className="bar-footer">
                <div className="keyboard-hints">
                  <span><kbd>Backspace</kbd> Delete word</span>
                  <span><kbd>Enter</kbd> Broadcast to call</span>
                </div>
                {error && (
                  <div className="error-indicator">
                    ⚠️ {error}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Live Subtitles Display */}
        {subtitleHistory.length > 0 && (
          <div className="subtitles-container">
            {subtitleHistory.map((subtitle) => (
              <div key={subtitle.id} className="subtitle-item">
                <div className="subtitle-text">"{subtitle.text}"</div>
                <div className="subtitle-timestamp">{subtitle.timestamp}</div>
              </div>
            ))}
          </div>
        )}

        {/* Error Messages */}
        {(error || cameraError) && (
          <div className="overlay-error">
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              <span>{error || cameraError}</span>
            </div>
          </div>
        )}
      </div>

      {/* Session Info Panel (Collapsible) */}
      <div className="session-info-panel">
        <div className="panel-header">
          <span>🔬 AI Session Info</span>
        </div>
        <div className="panel-content">
          <div className="info-row">
            <span>Session ID:</span>
            <code>{sessionId.slice(-12)}</code>
          </div>
          <div className="info-row">
            <span>Call ID:</span>
            <code>{callId.slice(-8)}</code>
          </div>
          <div className="info-row">
            <span>AI Backend:</span>
            <span>BiLSTM + Attention</span>
          </div>
          <div className="info-row">
            <span>Status:</span>
            <span className={isStreaming ? 'status-active' : 'status-idle'}>
              {isStreaming ? 'Interpreting' : 'Idle'}
            </span>
          </div>
          <div className="info-row">
            <span>Total Subtitles:</span>
            <span>{subtitleHistory.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCallPage;
