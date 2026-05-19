import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ token, setToken }) {
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const logout = () => {
    setToken(null);
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    navigate('/');
  };

  return (
    <div className="navbar">
      <Link to="/">
        <div className="logo">BlTube</div>
      </Link>

      <div className="nav-links">
        <Link to="/">Главная</Link>

        {token ? (
          <>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>👤 {username}</span>
            <Link to="/upload">Загрузить</Link>
            <button className="btn-modern" onClick={logout}>Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </>
        )}
      </div>
    </div>
  );
}

export default Navbar;