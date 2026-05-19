# BITube - Видеохостинг

## О проекте
BITube - веб-платформа для просмотра, загрузки и управления видеоконтентом.

## Технологии
- Backend: Python, Flask, JWT, SQLite
- Frontend: React, React Router, Axios

## Установка и запуск

### Запуск бэкенда
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py

### Запуск фронтенда
cd frontend/video-front
npm install
npm start

### Открыть сайт
http://localhost:3000


# API Документация

Базовый URL: http://localhost:5000/api

Аутентификация: Authorization: Bearer <token>

## 1. Регистрация
POST /register

Тело запроса:
{
  "username": "john",
  "email": "john@mail.ru",
  "password": "123456"
}

Ответ:
{
  "message": "Регистрация успешна"
}

## 2. Вход
POST /login

Тело запроса:
{
  "email": "john@mail.ru",
  "password": "123456"
}

Ответ:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "john",
  "user_id": 1
}

## 3. Получить список всех видео
GET /videos

Ответ:
[
  {
    "id": 1,
    "title": "BANANA VIDEO",
    "description": "Funny video",
    "thumbnail": "/api/thumbnails/thumb_123.jpg",
    "uploaded_at": "2026-05-18T14:24:15",
    "uploaded_by": "john",
    "likes": 42
  }
]

## 4. Получить одно видео
GET /videos/{id}

Ответ:
{
  "id": 1,
  "title": "BANANA VIDEO",
  "description": "Funny video",
  "thumbnail": "/api/thumbnails/thumb_123.jpg",
  "likes": 42,
  "uploaded_at": "2026-05-18T14:24:15",
  "uploaded_by": "john",
  "uploaded_by_email": "john@mail.ru",
  "url": "/api/videos/1/stream"
}

## 5. Загрузить видео (требуется JWT)
POST /videos/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>

Поля формы:
- title (string)
- description (string)
- video (file)
- thumbnail (file, опционально)

Ответ:
{
  "message": "Видео загружено",
  "video_id": 1
}

## 6. Потоковое воспроизведение видео
GET /videos/{id}/stream

Ответ: видеофайл (video/mp4)

## 7. Лайк/дизлайк видео (требуется JWT)
POST /videos/{id}/like
Authorization: Bearer <token>

Ответ:
{
  "liked": true
}

## 8. Получить комментарии видео
GET /videos/{id}/comments

Ответ:
[
  {
    "id": 1,
    "text": "Great video!",
    "user": "john",
    "user_email": "john@mail.ru",
    "created_at": "2026-05-18T15:00:00"
  }
]

## 9. Добавить комментарий (требуется JWT)
POST /videos/{id}/comments
Authorization: Bearer <token>

Тело запроса:
{
  "text": "Great video!"
}

Ответ:
{
  "message": "ok"
}