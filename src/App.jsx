// src/App.jsx
import { useState, useRef, useEffect } from 'react';
import './App.css';
import VideoCall from './components/VideoCall'; // We'll integrate this next

const API_BASE_URL = 'http://127.0.0.1:8000';

function App() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [signs, setSigns] = useState([]);
  const [sentence, setSentence] = useState('');
  
  const videoRef = useRef(null);
  const ws = useRef(null);
  const streamInterval = useRef(null);

  const startStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
      setIsStreaming(true);
      setSigns([]);
      setSentence('Waiting for interpretation...');

      ws.current = new WebSocket(`${API_BASE_URL.replace('http', 'ws')}/interpret`);

      ws.current.onopen = () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        streamInterval.current = setInterval(() => {
          if (ws.current?.readyState === WebSocket.OPEN) {
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
              if (blob) ws.current.send(blob);
            }, 'image/jpeg');
          }
        }, 250);
      };

      ws.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'interim') {
          setSigns(data.signs);
        } else if (data.type === 'final') {
          setSentence(data.sentence);
          setSigns([]);
          window.postMessage({ type: 'caption', sentence: data.sentence }, '*');
        }
      };

    } catch (error) {
      console.error("Could not start stream:", error);
    }
  };

  const stopStream = () => {
    clearInterval(streamInterval.current);
    if (ws.current) ws.current.close();
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setIsStreaming(false);
    setSigns([]);
    setSentence('');
  };

  const completeSentence = () => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send('{"action": "complete"}');
    }
  };

  useEffect(() => {
    return () => stopStream();
  }, []);

  return (
    <div className="app-grid-container">
      {/* --- LEFT COLUMN: VIDEO CONFERENCE --- */}
      <main className="video-conference-panel">
        <VideoCall />
      </main>

      {/* --- RIGHT COLUMN: INTERPRETATION PANEL --- */}
      <aside className="interpretation-panel">
        <header className="panel-header">
          <h2>Interpretation</h2>
        </header>

        <div className="local-video-container">
          <video ref={videoRef} autoPlay playsInline muted={true}></video>
        </div>

        <div className="controls">
          {!isStreaming ? (
            <button onClick={startStream}>Start Interpretation</button>
          ) : (
            <>
              <button onClick={stopStream} className="btn-stop">Stop</button>
              <button onClick={completeSentence} className="btn-complete">Complete Sentence</button>
            </>
          )}
        </div>

        <div className="output-section">
          <h3>Detected Signs</h3>
          <p className="signs-output">{signs.length > 0 ? signs.join(' → ') : '...'}</p>
        </div>

        <div className="output-section">
          <h3>Final Sentence</h3>
          <p className="sentence-output">{sentence || '...'}</p>
        </div>
      </aside>
    </div>
  );
}

export default App;