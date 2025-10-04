import React from 'react';
import { Routes, Route } from 'react-router-dom';  // No BrowserRouter import
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LiveInterpretationPage from './pages/LiveInterpretationPage';
import VideoCallPage from './pages/VideoCallPage';
import './App.css';

function App() {
  return (
    <div className="App">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/live-interpretation" element={<LiveInterpretationPage />} />
          <Route path="/video-call" element={<VideoCallPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
