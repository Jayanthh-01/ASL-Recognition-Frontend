import React from 'react';
import { useSimpleWebSocket } from '../hooks/useSimpleWebSocket';

const WebSocketTest = () => {
  const { isConnected, messages, error, connect, disconnect } = useSimpleWebSocket();

  return (
    <div style={{ 
      padding: '20px', 
      background: '#1a1a2e', 
      margin: '20px', 
      borderRadius: '10px',
      color: 'white'
    }}>
      <h3>🧪 WebSocket Connection Test</h3>
      
      <div style={{ margin: '20px 0' }}>
        <p><strong>Status:</strong> {isConnected ? '🟢 Connected' : '🔴 Disconnected'}</p>
        {error && <p style={{ color: '#ff5555' }}><strong>Error:</strong> {error}</p>}
      </div>

      <div style={{ margin: '20px 0' }}>
        <button 
          onClick={connect}
          style={{
            padding: '10px 20px',
            margin: '5px',
            background: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          🔌 Connect
        </button>
        
        <button 
          onClick={disconnect}
          style={{
            padding: '10px 20px',
            margin: '5px',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          ❌ Disconnect
        </button>
      </div>

      <div>
        <h4>📨 Messages Received:</h4>
        <div style={{ 
          maxHeight: '200px', 
          overflow: 'auto', 
          background: '#0f0f23', 
          padding: '10px', 
          borderRadius: '5px',
          marginTop: '10px'
        }}>
          {messages.length === 0 ? (
            <p style={{ color: '#888' }}>No messages yet...</p>
          ) : (
            messages.map((msg, index) => (
              <div key={index} style={{ 
                padding: '5px', 
                borderBottom: '1px solid #333',
                fontSize: '0.9rem'
              }}>
                <strong>{msg.type}:</strong> {JSON.stringify(msg)}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WebSocketTest;
