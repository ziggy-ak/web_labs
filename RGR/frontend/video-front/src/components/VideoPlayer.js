import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

function VideoPlayer({ token }) {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [videos, setVideos] = useState([]);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setVideo(null);
    setComments([]);
    setText('');
    setLoading(true);
    load();
  }, [id]);

  const load = async () => {
    try {
      const videoRes = await axios.get(`/api/videos/${id}`);
      const videosRes = await axios.get('/api/videos');
      const commentsRes = await axios.get(`/api/videos/${id}/comments`);
      setVideo(videoRes.data);
      setVideos(videosRes.data);
      setComments(commentsRes.data);
    } catch (err) {
      console.error('Ошибка:', err);
    } finally {
      setLoading(false);
    }
  };

  const like = async () => {
    if (!token) return;
    try {
      await axios.post(`/api/videos/${id}/like`, {}, { headers: { Authorization: `Bearer ${token}` } });
      load();
    } catch (err) {}
  };

  const sendComment = async (e) => {
    e.preventDefault();
    if (!token || !text.trim()) return;
    try {
      await axios.post(`/api/videos/${id}/comments`, { text }, { headers: { Authorization: `Bearer ${token}` } });
      setText('');
      load();
    } catch (err) {}
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 50 }}>Загрузка...</div>;
  if (!video) return <div style={{ textAlign: 'center', padding: 50 }}>Видео не найдено</div>;

  return (
    <div>
      <div style={{ background: '#000', borderRadius: '12px', overflow: 'hidden', marginBottom: '24px' }}>
        <video key={id} controls style={{ width: '100%', maxHeight: '70vh' }}>
          <source src={video.url} type="video/mp4" />
        </video>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px' }}>
        <div>
          <h1 style={{ fontSize: '20px', marginBottom: '16px' }}>{video.title}</h1>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #1f2937', marginBottom: '24px' }}>
            <div>
              <div style={{ fontWeight: '600', marginBottom: '4px' }}>{video.uploaded_by}</div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>{video.uploaded_by_email}</div>
              <div style={{ fontSize: '13px', color: '#9ca3af' }}>{new Date(video.uploaded_at).toLocaleString()}</div>
            </div>
            <button className="btn-modern" onClick={like}>👍 {video.likes}</button>
          </div>
          <div style={{ background: '#111827', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '12px' }}>Описание</h3>
            <p>{video.description || 'Нет описания'}</p>
          </div>
          <div style={{ background: '#111827', padding: '20px', borderRadius: '12px' }}>
            <h3 style={{ marginBottom: '20px' }}>Комментарии ({comments.length})</h3>
            {token && (
              <form onSubmit={sendComment}>
                <textarea className="input-modern" rows="3" placeholder="Напишите комментарий..." value={text} onChange={e => setText(e.target.value)} style={{ marginBottom: '10px' }} />
                <button className="btn-modern" type="submit">Отправить</button>
              </form>
            )}
            {comments.map(c => (
              <div key={c.id} style={{ background: '#1f2937', padding: '14px', borderRadius: '8px', marginBottom: '12px' }}>
                <div style={{ fontWeight: '600', marginBottom: '4px' }}>{c.user}</div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>{c.user_email}</div>
                <div style={{ fontSize: '14px' }}>{c.text}</div>
                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '8px' }}>{new Date(c.created_at).toLocaleString()}</div>
              </div>
            ))}
            {comments.length === 0 && <div style={{ textAlign: 'center', padding: '30px', color: '#6b7280' }}>Нет комментариев. Будьте первым!</div>}
          </div>
        </div>
        <div>
          <h3 style={{ marginBottom: '20px' }}>Другие видео</h3>
          {videos.filter(v => v.id !== video.id).slice(0, 6).map(v => (
            <Link key={v.id} to={`/video/${v.id}`}>
              <div style={{ marginBottom: '16px', cursor: 'pointer', background: '#111827', borderRadius: '12px', overflow: 'hidden' }}>
                {v.thumbnail ? (
                  <img src={v.thumbnail} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
                ) : (
                  <div className="video-thumb" style={{ height: 'auto', aspectRatio: '16/9' }} />
                )}
                <div style={{ padding: '12px' }}>
                  <div style={{ fontWeight: '600', marginBottom: '6px' }}>{v.title}</div>
                  <div className="video-meta">{v.uploaded_by}</div>
                  <div className="video-meta">👍 {v.likes}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;