// useSimpleWebSocket.js - Fixed version without reconnection loops
import { useState, useEffect, useRef } from 'react';

export const useSimpleWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);
  const shouldReconnect = useRef(false);

  const connect = () => {
    // Don't connect if already connecting or connected
    if (socketRef.current && socketRef.current.readyState === WebSocket.CONNECTING) {
      console.log('⏳ Already connecting...');
      return;
    }
    
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      console.log('✅ Already connected');
      return;
    }

    try {
      console.log('🔄 Connecting to backend...');
      
      // Generate unique session ID
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const ws = new WebSocket(`ws://localhost:8000/ws/${sessionId}`);
      socketRef.current = ws;
      shouldReconnect.current = true;

      ws.onopen = () => {
        console.log('✅ WebSocket connected successfully!');
        setIsConnected(true);
        setError(null);
      };

      ws.onmessage = (event) => {
        try {
          console.log('📨 Received message:', event.data);
          const message = JSON.parse(event.data);
          setMessages(prev => [...prev.slice(-9), message]); // Keep last 10 messages
        } catch (err) {
          console.error('❌ Error parsing message:', err);
        }
      };

      ws.onclose = (event) => {
        console.log('❌ WebSocket closed:', event.code, event.reason);
        setIsConnected(false);
        
        // Only show error if it wasn't a deliberate disconnect
        if (event.code !== 1000 && shouldReconnect.current) {
          setError(`Connection closed: ${event.code}`);
        }
      };

      ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setError('WebSocket connection error');
        setIsConnected(false);
      };

    } catch (err) {
      console.error('❌ Failed to create WebSocket:', err);
      setError(`Failed to create WebSocket: ${err.message}`);
    }
  };

  const disconnect = () => {
    shouldReconnect.current = false;
    
    if (socketRef.current) {
      if (socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.close(1000, 'Manual disconnect');
      }
      socketRef.current = null;
    }
    
    setIsConnected(false);
    setMessages([]);
    console.log('👋 Disconnected manually');
  };

  const sendMessage = (message) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
      console.log('📤 Sent message:', message.type);
      return true;
    }
    console.warn('⚠️ Cannot send message - not connected');
    return false;
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      shouldReconnect.current = false;
      if (socketRef.current) {
        socketRef.current.close(1000, 'Component unmount');
      }
    };
  }, []);

  return {
    isConnected,
    messages,
    error,
    connect,
    disconnect,
    sendMessage
  };
};
