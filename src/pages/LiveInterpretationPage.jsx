// LiveInterpretationPage.jsx - FIXED VERSION
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSimpleWebSocket } from '../hooks/useSimpleWebSocket';
import './LiveInterpretationPage.css';

const LiveInterpretationPage = () => {
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [connectionAttempted, setConnectionAttempted] = useState(false);
  
  // States for detected words and streaming
  const [detectedWords, setDetectedWords] = useState([]);
  const [lastPrediction, setLastPrediction] = useState(null);
  const [finalSentence, setFinalSentence] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Camera refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  // FIX: Add streaming ref to avoid closure issues
  const isStreamingRef = useRef(false);

  // WebSocket connection
  const {
    isConnected,
    messages,
    error: wsError,
    connect,
    disconnect,
    sendMessage
  } = useSimpleWebSocket();

  // Connect WebSocket once on component mount
  useEffect(() => {
    if (!connectionAttempted) {
      console.log('🔌 Connecting to SignFlow AI backend...');
      setConnectionAttempted(true);
      connect();
    }
    
    return () => {
      console.log('🧹 Cleaning up...');
      stopCamera();
      disconnect();
    };
  }, []);

  // Monitor isStreaming state changes
  useEffect(() => {
    console.log('🔄 isStreaming state changed to:', isStreaming);
    // FIX: Update ref whenever state changes
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  // Listen for backend messages
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      console.log('📨 Processing message:', lastMessage.type);
      
      switch (lastMessage.type) {
        case 'session_connected':
          console.log('✅ Session connected to backend');
          break;
          
        case 'session_started':
          console.log('▶️ Backend session started');
          // FIX: Ensure streaming stays true
          if (!isStreamingRef.current) {
            console.log('🔄 Backend confirmed - ensuring streaming is active');
            setIsStreaming(true);
            isStreamingRef.current = true;
          }
          break;
          
        case 'session_stopped':
          console.log('⏹️ Backend session stopped');
          setDetectedWords([]);
          setIsStreaming(false);
          isStreamingRef.current = false;
          break;
          
        case 'word_detected':
          console.log('🎯 Word detected:', lastMessage.word);
          setLastPrediction({
            word: lastMessage.word,
            confidence: lastMessage.confidence,
            model_used: lastMessage.model_used || 'Working Demo'
          });
          setDetectedWords(lastMessage.current_words || []);
          break;
          
        case 'sentence_completed':
          console.log('✅ Sentence completed:', lastMessage.final_sentence);
          setFinalSentence(lastMessage.final_sentence);
          setDetectedWords([]);
          break;
      }
    }
  }, [messages]);

  // Camera functions
  const startCamera = async () => {
    try {
      console.log('🎥 Starting camera...');
      setCameraError(null);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        videoRef.current.onloadedmetadata = () => {
          console.log('📹 Camera ready, starting frame capture...');
          startFrameCapture();
        };
      }

      return true;
    } catch (error) {
      console.error('❌ Camera error:', error);
      setCameraError(`Camera error: ${error.message}`);
      return false;
    }
  };

  const stopCamera = () => {
    console.log('📹 Stopping camera...');
    
    // Stop frame capture
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    // Stop video stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startFrameCapture = () => {
    console.log('🎬 Starting frame capture for AI processing...');
    
    // Capture and send frames every 200ms (5 FPS)
    intervalRef.current = setInterval(() => {
      captureAndSendFrame();
    }, 200);
  };

  // FIX: Use ref instead of state for immediate check
  const captureAndSendFrame = () => {
    console.log('🎬 captureAndSendFrame called');
    
    // FIX: Use ref instead of state to avoid closure issues
    if (!isStreamingRef.current) {
        console.log('❌ Not streaming (ref check)');
        return;
    }
    
    if (!isConnected) {
        console.log('❌ Not connected');
        return;
    }
    
    if (!videoRef.current) {
        console.log('❌ No video element');
        return;
    }
    
    if (!canvasRef.current) {
        console.log('❌ No canvas element');
        return;
    }

    try {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        
        console.log('🎥 Video ready state:', video.readyState);
        console.log('🎥 Video dimensions:', video.videoWidth, 'x', video.videoHeight);
        
        if (video.videoWidth === 0 || video.videoHeight === 0) {
            console.log('❌ Video not ready yet');
            return;
        }
        
        const ctx = canvas.getContext('2d');

        // Set canvas size
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        console.log('🎨 Canvas size set to:', canvas.width, 'x', canvas.height);

        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        console.log('🎨 Frame drawn to canvas');

        // Convert to base64
        const frameData = canvas.toDataURL('image/jpeg', 0.8);
        console.log('📊 Frame data length:', frameData.length);
        
        // Send frame to backend
        const success = sendMessage({
            type: 'video_frame',
            frame_data: frameData
        });

        if (success) {
            console.log('📤 Frame sent to backend successfully');
        } else {
            console.log('❌ Failed to send frame to backend');
        }

    } catch (error) {
        console.error('❌ Frame capture error:', error);
    }
  };

  // Start/Stop session handler
  const handleStartStopSession = async () => {
    console.log('🔵 handleStartStopSession called, current isStreaming:', isStreaming);
    
    if (!isStreaming) {
      console.log('🎬 Starting session...');
      
      const cameraStarted = await startCamera();
      console.log('📹 Camera started result:', cameraStarted);
      
      if (cameraStarted) {
        console.log('✅ Setting isStreaming to TRUE');
        setIsStreaming(true);
        isStreamingRef.current = true; // FIX: Set ref immediately
        
        // Notify backend
        const messageSent = sendMessage({
          type: 'start_session',
          session_type: 'solo'
        });
        
        console.log('📤 Backend message sent:', messageSent);
        console.log('✅ Session started successfully');
      } else {
        console.log('❌ Camera failed to start');
      }
      
    } else {
      console.log('⏹️ Stopping session...');
      
      stopCamera();
      setIsStreaming(false);
      isStreamingRef.current = false; // FIX: Clear ref immediately
      setDetectedWords([]);
      
      // Notify backend
      sendMessage({
        type: 'stop_session'
      });
    }
  };

  // Complete sentence handler
  const handleCompleteSentence = () => {
    if (detectedWords.length > 0) {
      console.log('📝 Completing sentence...');
      sendMessage({
        type: 'complete_sentence'
      });
    }
  };

  // Delete last word handler
  const handleDeleteLastWord = () => {
    if (detectedWords.length > 0) {
      console.log('🗑️ Deleting last word...');
      sendMessage({
        type: 'delete_last_word'
      });
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isStreaming) return;

      if (event.key === 'Backspace') {
        event.preventDefault();
        handleDeleteLastWord();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        handleCompleteSentence();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStreaming, detectedWords]);

  const error = wsError || cameraError;

  return (
    <div className="live-interpretation-page">
      <div className="page-header">
        <h1>Solo Live Interpretation</h1>
        <p>Practice sign language with real-time AI feedback</p>
        
        {/* Connection Status */}
        <div className={`connection-status-bar ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="status-indicator">
            {isConnected ? '🟢 Connected to AI Backend' : '🔴 Connecting to AI Backend...'}
          </span>
          {lastPrediction && (
            <span className="model-info">
              Model: {lastPrediction.model_used}
            </span>
          )}
        </div>
      </div>

      <div className="content-grid">
        {/* Left Panel - Camera */}
        <div className="left-panel">
          <div className="video-container">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`video-feed ${isStreaming ? 'streaming' : 'inactive'}`}
            />
            
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            
            {!isStreaming && (
              <div className="video-overlay">
                <div className="overlay-content">
                  <h3>📹 Camera Feed</h3>
                  <p>Click "Start Session" to begin</p>
                </div>
              </div>
            )}

            {isStreaming && (
              <div className="streaming-overlay">
                <div className="recording-indicator">
                  <span className="red-dot"></span>
                  <span>LIVE</span>
                </div>
                {lastPrediction && (
                  <div className="prediction-overlay">
                    <span className="confidence-badge">
                      {(lastPrediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="controls-section">
            <div className="main-controls">
              <button 
                className={`session-btn ${isStreaming ? 'stop' : 'start'}`}
                onClick={handleStartStopSession}
                disabled={!isConnected}
              >
                {isStreaming ? '⏹️ Stop Session' : '▶️ Start Session'}
              </button>

              <button 
                className="complete-btn"
                onClick={handleCompleteSentence}
                disabled={!isStreaming || detectedWords.length === 0}
              >
                ✅ Complete ({detectedWords.length})
              </button>

              <button 
                className="delete-btn"
                onClick={handleDeleteLastWord}
                disabled={!isStreaming || detectedWords.length === 0}
              >
                🗑️ Delete Last
              </button>
            </div>

            {/* Debug Info */}
            <div className="debug-info">
              <div className="debug-item">
                <span>Connection:</span>
                <span className={isConnected ? 'success' : 'error'}>
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div className="debug-item">
                <span>Streaming:</span>
                <span className={isStreaming ? 'success' : 'inactive'}>
                  {isStreaming ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="debug-item">
                <span>Words:</span>
                <span>{detectedWords.length}</span>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="error-section">
                <div className="error-message">
                  <span className="error-icon">⚠️</span>
                  <span className="error-text">{error}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Results */}
        <div className="right-panel">
          {/* Detected Signs */}
          <div className="output-section">
            <div className="section-header">
              <h3>🎯 Detected Signs</h3>
              <span className="word-counter">{detectedWords.length} words</span>
            </div>
            
            <div className="detected-signs-container">
              {detectedWords.length > 0 ? (
                <div className="word-tokens">
                  {detectedWords.map((word, index) => (
                    <span 
                      key={`${word}-${index}-${Date.now()}`} 
                      className={`word-token ${index === detectedWords.length - 1 ? 'latest' : ''}`}
                    >
                      {word}
                      {index === detectedWords.length - 1 && lastPrediction && (
                        <span className="confidence-indicator">
                          {(lastPrediction.confidence * 100).toFixed(0)}%
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="placeholder-content">
                  <div className="placeholder-icon">👋</div>
                  <p>Waiting for signs...</p>
                  <small>Start signing to see predictions</small>
                </div>
              )}
            </div>
          </div>

          {/* Final Sentence */}
          <div className="output-section">
            <div className="section-header">
              <h3>📝 Final Sentence</h3>
            </div>
            
            <div className="final-sentence-container">
              {finalSentence ? (
                <div className="sentence-result">
                  <div className="sentence-text">
                    <span className="quote-mark">"</span>
                    {finalSentence}
                    <span className="quote-mark">"</span>
                  </div>
                  
                  <div className="sentence-actions">
                    <button 
                      className="copy-btn"
                      onClick={() => {
                        navigator.clipboard.writeText(finalSentence);
                        console.log('📋 Copied to clipboard');
                      }}
                    >
                      📋 Copy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="placeholder-content">
                  <div className="placeholder-icon">✨</div>
                  <p>Completed sentences appear here</p>
                  <small>Press Enter to complete sentence</small>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveInterpretationPage;
