import React, { useState, useRef } from 'react';
import './UploadPage.css';

const API_BASE_URL = 'http://127.0.0.1:8000';

const UploadPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [processedVideoUrl, setProcessedVideoUrl] = useState('');
  const [finalSentence, setFinalSentence] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('Please select a video file to begin.');
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadStatus(`Selected file: ${file.name}`);
      setProcessedVideoUrl('');
      setFinalSentence('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadStatus('No file selected. Please choose a video first.');
      return;
    }

    setIsProcessing(true);
    setUploadStatus('Uploading and processing... This may take a moment.');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch(`${API_BASE_URL}/upload-video`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Server responded with an error.');
      }

      const data = await response.json();
      setProcessedVideoUrl(`${API_BASE_URL}${data.processed_video_url}`);
      setFinalSentence(data.sentence);
      setUploadStatus('Processing complete!');

    } catch (error) {
      console.error("Upload error:", error);
      setUploadStatus('An error occurred during processing. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="upload-page-container">
      <div className="upload-card">
        <h1>Upload & Interpret</h1>
        <p className="page-subtitle">Process a pre-recorded video to generate captions.</p>
        
        <div className="upload-area">
          <input 
            type="file" 
            accept="video/*" 
            onChange={handleFileChange}
            ref={fileInputRef}
            style={{ display: 'none' }} 
          />
          <button 
            className="btn-select-file" 
            onClick={() => fileInputRef.current.click()}
            disabled={isProcessing}
          >
            Choose Video File
          </button>
          <button 
            className="btn-upload" 
            onClick={handleUpload} 
            disabled={!selectedFile || isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Upload & Process'}
          </button>
        </div>
        <p className="status-text">{uploadStatus}</p>
      </div>

      {processedVideoUrl && (
        <div className="result-card">
          <h2>Result</h2>
          <video src={processedVideoUrl} controls autoPlay loop></video>
          <div className="result-sentence">
            <h3>Interpreted Sentence:</h3>
            <p>{finalSentence}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;

