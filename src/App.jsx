import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LiveInterpretationPage from './pages/LiveInterpretationPage';
import UploadPage from './pages/UploadPage';
import VideoCallPage from './pages/VideoCallPage'; // <-- 1. IMPORT THE NEW PAGE

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/live" element={<LiveInterpretationPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/videocall" element={<VideoCallPage />} /> {/* <-- 2. ADD THE NEW ROUTE */}
        </Routes>
      </main>
    </div>
  );
}

export default App;

