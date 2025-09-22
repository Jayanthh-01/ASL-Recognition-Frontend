import React, { useState, useRef, useEffect } from 'react';
import './VideoCallPage.css';

const API_BASE_URL = 'http://12s7.0.0.1:8000';

const VideoCallPage = () => {
  const meetingUrl = "https://mirotalk.up.railway.app/join/SignFlow-AI-Room";

  // State and Refs for our interpretation logic
  const [isStreaming, setIsStreaming] = useState(false);
  const [signs, setSigns] = useState([]);
  const [sentence, setSentence] = useState('');
  
  const videoRef = useRef(null);
  const ws = useRef(null);
  const streamInterval = useRef(null);

  // --- WebSocket & Stream Logic (copied from LiveInterpretationPage) ---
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
          // TODO: Broadcast this sentence to the MiroTalk call
          alert(`Broadcasting Caption: ${data.sentence}`);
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
    <div className="videocall-grid-container">
      {/* --- Main Area: MiroTalk Video Conference --- */}
      <div className="mirotalk-panel">
        <iframe
          src={meetingUrl}
          allow="camera; microphone; fullscreen; speaker; display-capture"
          title="SignFlow AI Video Call"
          className="mirotalk-iframe"
        ></iframe>
      </div>

      {/* --- Sidebar: Interpretation Hub --- */}
      <aside className="interpretation-hub">
        <header className="hub-header">
          <h2>Interpretation Hub</h2>
        </header>

        <div className="local-video-container">
          <video ref={videoRef} autoPlay playsInline muted={true}></video>
          <p className="video-label">Your Camera</p>
        </div>

        <div className="hub-controls">
          {!isStreaming ? (
            <button onClick={startStream} className="btn btn-start">
              Start Interpretation
            </button>
          ) : (
            <>
              <button onClick={stopStream} className="btn btn-stop">Stop</button>
              <button onClick={completeSentence} className="btn btn-complete">Complete</button>
            </>
          )}
        </div>

        <div className="hub-output-section">
          <h3>Detected Signs</h3>
          <p className="signs-output">{signs.length > 0 ? signs.join(' → ') : '...'}</p>
        </div>

        <div className="hub-output-section">
          <h3>Final Sentence (Caption)</h3>
          <p className="sentence-output">{sentence || '...'}</p>
        </div>
      </aside>
    </div>
  );
};

export default VideoCallPage;

