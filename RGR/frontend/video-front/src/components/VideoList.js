import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function VideoList() {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const load = async () => {
      const res = await axios.get('/api/videos');
      setVideos(res.data);
    };
    load();
  }, []);

  return (
    <div>
      <h1>Все видео</h1>
      <div className="video-grid">
        {videos.map(video => (
          <Link key={video.id} to={`/video/${video.id}`}>
            <div className="video-card">
              {video.thumbnail ? (
                <img src={video.thumbnail} alt={video.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
              ) : (
                <div className="video-thumb" />
              )}
              <div className="video-content">
                <div className="video-title">{video.title}</div>
                <div className="video-meta">{video.uploaded_by}</div>
                <div className="video-meta">👍 {video.likes}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default VideoList;