// src/components/VideoCall.jsx
import React from 'react';
import './VideoCall.css';

const VideoCall = () => {
  // We create the full URL for the MiroTalk room we want to embed.
  // You can change 'asl-interpretation-room' to any name you like.
  const meetingUrl = "https://mirotalk.up.railway.app/join/asl-interpretation-room";

  return (
    <div className="video-call-wrapper">
      <iframe
        src={meetingUrl}
        allow="camera; microphone; fullscreen; speaker; display-capture"
        title="MiroTalk Video Call"
        className="mirotalk-iframe"
      ></iframe>
    </div>
  );
};

export default VideoCall;