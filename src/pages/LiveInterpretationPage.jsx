import { useState, useRef, useEffect } from 'react';
import './LiveInterpretationPage.css';

const API_BASE_URL = 'http://127.0.0.1:8000';

const LiveInterpretationPage = () => {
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
      setSentence('...');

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
    <div className="live-page-wrapper">
      <div className="live-grid-container">
        {/* Left Panel: Video and Controls */}
        <div className="video-panel">
          <h1>Live Interpretation</h1>
          <p className="page-subtitle">Your personal space to practice and receive real-time feedback.</p>
          <div className="video-container">
            <video ref={videoRef} autoPlay playsInline muted={true}></video>
          </div>
          <div className="live-controls">
            {!isStreaming ? (
              <button onClick={startStream} className="btn btn-start">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>
                Start Session
              </button>
            ) : (
              <>
                <button onClick={stopStream} className="btn btn-stop">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                  Stop Session
                </button>
                <button onClick={completeSentence} className="btn btn-complete">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Complete Sentence
                </button>
              </>
            )}
          </div>
        </div>
        
        {/* Right Panel: Text Output */}
        <div className="output-panel">
          <div className="output-section">
            <h2>Detected Signs</h2>
            <p className="signs-output">{signs.length > 0 ? signs.join(' → ') : '...'}</p>
          </div>
          <div className="output-section">
            <h2>Final Sentence</h2>
            <p className="sentence-output">{sentence || '...'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveInterpretationPage;