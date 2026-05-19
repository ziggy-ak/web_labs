import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import VideoList from './components/VideoList';
import UploadVideo from './components/UploadVideo';
import VideoPlayer from './components/VideoPlayer';
import Navbar from './components/Navbar';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  return (
    <BrowserRouter>
      <Navbar token={token} setToken={setToken} />
      <div className="container">
        <Routes>
          <Route path="/" element={<VideoList />} />
          <Route path="/login" element={<Login setToken={setToken} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/upload" element={token ? <UploadVideo token={token} /> : <Navigate to="/login" />} />
          <Route path="/video/:id" element={<VideoPlayer token={token} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;