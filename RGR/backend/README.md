# API Документация BlTube

## Базовый URL
`http://localhost:5000/api`

## Эндпоинты

### Регистрация
- **POST** `/register`
- Тело: `{ "username": "string", "email": "string", "password": "string" }`
- Ответ: `{ "message": "Регистрация успешна" }`

### Вход
- **POST** `/login`
- Тело: `{ "email": "string", "password": "string" }`
- Ответ: `{ "access_token": "jwt_token", "username": "string", "user_id": 1 }`

### Получить все видео
- **GET** `/videos`
- Ответ: `[{ "id": 1, "title": "string", "uploaded_by": "string", "likes": 0 }]`

### Загрузить видео (требуется JWT)
- **POST** `/videos/upload`
- Тело: `multipart/form-data` (title, description, video, thumbnail)
- Заголовок: `Authorization: Bearer <token>`

### Получить информацию о видео
- **GET** `/videos/<id>`
- Ответ: `{ "id": 1, "title": "string", "description": "string", "likes": 0, "url": "/api/videos/1/stream" }`

### Поставить/убрать лайк (требуется JWT)
- **POST** `/videos/<id>/like`

### Получить комментарии
- **GET** `/videos/<id>/comments`

### Добавить комментарий (требуется JWT)
- **POST** `/videos/<id>/comments`
- Тело: `{ "text": "string" }`