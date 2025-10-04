// src/hooks/useWebSocket.js - Fixed version with better error handling
import { useState, useEffect, useRef, useCallback } from 'react';

export const useWebSocket = (sessionId) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [detectedWords, setDetectedWords] = useState([]);
  const [lastPrediction, setLastPrediction] = useState(null);
  const [finalSentence, setFinalSentence] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [error, setError] = useState(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);

  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    if (!sessionId) return;

    try {
      console.log(`🔄 Attempting WebSocket connection (attempt ${connectionAttempts + 1})...`);
      
      const ws = new WebSocket(`ws://localhost:8000/ws/${sessionId}`);
      socketRef.current = ws;

      ws.onopen = () => {
        console.log('✅ WebSocket connected successfully');
        setIsConnected(true);
        setError(null);
        setSocket(ws);
        setConnectionAttempts(0);
        
        // Send a test ping to keep connection alive
        setTimeout(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 1000);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('📨 WebSocket message received:', message);
          handleWebSocketMessage(message);
        } catch (err) {
          console.error('❌ Error parsing WebSocket message:', err);
        }
      };

      ws.onclose = (event) => {
        console.log('❌ WebSocket connection closed:', event.code, event.reason);
        setIsConnected(false);
        setSocket(null);
        
        // Attempt reconnection if it wasn't a deliberate close
        if (event.code !== 1000 && connectionAttempts < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, connectionAttempts), 10000);
          console.log(`🔄 Reconnecting in ${delay}ms...`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            setConnectionAttempts(prev => prev + 1);
            connect();
          }, delay);
        } else if (connectionAttempts >= maxReconnectAttempts) {
          setError('Connection failed. Please refresh the page.');
        }
      };

      ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setError('WebSocket connection error');
      };

    } catch (err) {
      console.error('❌ WebSocket creation error:', err);
      setError('Failed to create WebSocket connection');
    }
  }, [sessionId, connectionAttempts]);

  const handleWebSocketMessage = useCallback((message) => {
    switch (message.type) {
      case 'session_started':
        console.log('🎬 Session started');
        setError(null);
        break;

      case 'session_stopped':
        console.log('⏹️ Session stopped');
        setDetectedWords([]);
        setLastPrediction(null);
        break;

      case 'word_detected':
        console.log('🎯 Word detected:', message.word, `(${(message.confidence * 100).toFixed(1)}%)`);
        setLastPrediction({
          word: message.word,
          confidence: message.confidence,
          model_used: message.model_used || 'BiLSTM'
        });
        setDetectedWords(message.current_words || []);
        break;

      case 'word_deleted':
        console.log('🗑️ Word deleted');
        setDetectedWords(message.current_words || []);
        break;

      case 'sentence_completed':
        console.log('✅ Sentence completed:', message.final_sentence);
        setFinalSentence(message.final_sentence);
        setAudioUrl(message.audio_url);
        setDetectedWords([]);
        setLastPrediction(null);
        break;

      case 'subtitle_broadcast':
        console.log('📡 Subtitle broadcast:', message.final_sentence);
        setFinalSentence(message.final_sentence);
        break;

      case 'error':
        console.error('❌ Backend error:', message.message);
        setError(message.message);
        break;

      case 'pong':
        // Keep-alive response
        console.log('🏓 Pong received');
        break;

      default:
        console.log('❓ Unknown message type:', message.type);
    }
  }, []);

  const sendMessage = useCallback((message) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      try {
        console.log('📤 Sending message:', message.type);
        socket.send(JSON.stringify(message));
        return true;
      } catch (err) {
        console.error('❌ Error sending message:', err);
        setError('Failed to send message');
        return false;
      }
    } else {
      console.warn('⚠️ WebSocket not ready, message not sent:', message.type);
      setError('WebSocket not connected');
      return false;
    }
  }, [socket]);

  const startSession = useCallback((sessionType = 'solo', callId = null) => {
    const success = sendMessage({
      type: 'start_session',
      session_type: sessionType,
      call_id: callId
    });
    
    if (success) {
      console.log(`🎬 Starting ${sessionType} session...`);
    }
    
    return success;
  }, [sendMessage]);

  const stopSession = useCallback(() => {
    const success = sendMessage({
      type: 'stop_session'
    });
    
    if (success) {
      console.log('⏹️ Stopping session...');
    }
    
    return success;
  }, [sendMessage]);

  const sendVideoFrame = useCallback((frameData) => {
    // Only send frames if we have detected words or it's the first few frames
    if (isConnected && socket && socket.readyState === WebSocket.OPEN) {
      return sendMessage({
        type: 'video_frame',
        frame_data: frameData
      });
    }
    return false;
  }, [isConnected, socket, sendMessage]);

  const deleteLastWord = useCallback(() => {
    const success = sendMessage({
      type: 'delete_last_word'
    });
    
    if (success) {
      console.log('🗑️ Deleting last word...');
    }
    
    return success;
  }, [sendMessage]);

  const completeSentence = useCallback(() => {
    const success = sendMessage({
      type: 'complete_sentence'
    });
    
    if (success) {
      console.log('✅ Completing sentence...');
    }
    
    return success;
  }, [sendMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (socketRef.current) {
      socketRef.current.close(1000, 'Deliberate disconnect');
    }
    
    setSocket(null);
    setIsConnected(false);
    console.log('👋 WebSocket disconnected deliberately');
  }, []);

  // Initialize connection
  useEffect(() => {
    connect();
    
    return () => {
      disconnect();
    };
  }, [sessionId]); // Only reconnect when sessionId changes

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return {
    isConnected,
    detectedWords,
    lastPrediction,
    finalSentence,
    audioUrl,
    error,
    connectionAttempts,
    startSession,
    stopSession,
    sendVideoFrame,
    deleteLastWord,
    completeSentence,
    disconnect
  };
};
