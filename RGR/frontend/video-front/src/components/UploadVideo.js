import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function UploadVideo({ token }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [thumbnail, setThumbnail] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const upload = async (e) => {
    e.preventDefault();
    if (!file) {
      alert('Выберите видеофайл');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('video', file);
    if (thumbnail) formData.append('thumbnail', thumbnail);

    try {
      await axios.post('/api/videos/upload', formData, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
      });
      navigate('/');
    } catch (err) {
      alert('Ошибка загрузки');
      setUploading(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>Загрузка видео</h1>
      <form onSubmit={upload}>
        <input className="input-modern" placeholder="Название" value={title} onChange={e => setTitle(e.target.value)} required />
        <textarea className="input-modern" placeholder="Описание" value={description} onChange={e => setDescription(e.target.value)} rows="4" />
        <input className="input-modern" type="file" accept="video/*" onChange={e => setFile(e.target.files[0])} required />
        <div style={{ margin: '10px 0', color: '#9ca3af' }}>Превью (jpg/png, необязательно)</div>
        <input className="input-modern" type="file" accept="image/*" onChange={e => setThumbnail(e.target.files[0])} />
        <button className="btn-modern" type="submit" disabled={uploading} style={{ width: '100%' }}>{uploading ? 'Загрузка...' : 'Загрузить'}</button>
      </form>
    </div>
  );
}

export default UploadVideo;