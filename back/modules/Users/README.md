# Users API Documentation

## 📋 Обзор

Users модуль предоставляет полный набор API endpoints для управления пользователями в USOF Forum. Все endpoints требуют аутентификации через JWT токены.

## 🔐 Аутентификация

Все endpoints требуют аутентификации. Токен передается через httpOnly cookies или Authorization header.

## 📊 Endpoints

### 1. GET /api/users - Получить список пользователей

**Права доступа:** Только администраторы

**Query параметры:**
- `page` (число) - Номер страницы (по умолчанию: 1)
- `limit` (число) - Количество пользователей на странице (по умолчанию: 10, максимум: 100)
- `role` (string) - Фильтр по роли: 'user' или 'admin'
- `isBlocked` (boolean) - Фильтр по статусу блокировки
- `search` (string) - Поиск по username, fullName или email
- `sortBy` (string) - Поле для сортировки: 'username', 'fullName', 'email', 'rating', 'createdAt', 'updatedAt'
- `sortOrder` (string) - Порядок сортировки: 'ASC' или 'DESC'

**Пример запроса:**
```bash
GET /api/users?page=1&limit=5&role=user&search=test&sortBy=createdAt&sortOrder=DESC
```

**Ответ:**
```json
{
  "success": true,
  "message": "Users list retrieved successfully",
  "data": [
    {
      "id": "uuid",
      "username": "testuser",
      "fullName": "Test User",
      "email": "test@example.com",
      "avatarUrl": "/uploads/avatars/avatar-123.png",
      "rating": 50,
      "role": "user",
      "isBlocked": false,
      "emailVerified": true,
      "createdAt": "2025-09-04T12:18:55.000Z",
      "updatedAt": "2025-09-04T12:18:55.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalUsers": 25,
    "limit": 5
  }
}
```

### 2. GET /api/users/:id - Получить профиль пользователя

**Права доступа:** Авторизованные пользователи

**Параметры:**
- `id` (string) - UUID пользователя

**Ответ:**
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "id": "uuid",
    "username": "testuser",
    "fullName": "Test User",
    "email": "test@example.com",
    "avatarUrl": "/uploads/avatars/avatar-123.png",
    "rating": 50,
    "role": "user",
    "isBlocked": false,
    "emailVerified": true,
    "createdAt": "2025-09-04T12:18:55.000Z",
    "updatedAt": "2025-09-04T12:18:55.000Z"
  }
}
```

### 3. PATCH /api/users/:id - Обновить профиль пользователя

**Права доступа:** Сам пользователь или администратор

**Параметры:**
- `id` (string) - UUID пользователя

**Тело запроса:**
```json
{
  "username": "newusername",
  "fullName": "New Full Name",
  "email": "new@example.com"
}
```

**Валидация:**
- `username`: 3-30 символов, только буквы, цифры, подчеркивания
- `fullName`: 2-100 символов
- `email`: валидный email формат

### 4. GET /api/users/stats - Статистика пользователей

**Права доступа:** Только администраторы

**Ответ:**
```json
{
  "success": true,
  "message": "Users statistics retrieved successfully",
  "data": {
    "totalUsers": 100,
    "adminCount": 5,
    "userCount": 95,
    "blockedCount": 3,
    "verifiedCount": 87,
    "newUsersThisWeek": 12,
    "newUsersThisMonth": 45
  }
}
```

### 5. PATCH /api/users/:id/block - Заблокировать/разблокировать пользователя

**Права доступа:** Только администраторы

**Ограничения:** Нельзя заблокировать самого себя

**Тело запроса:**
```json
{
  "isBlocked": true
}
```

### 6. PATCH /api/users/:id/role - Изменить роль пользователя

**Права доступа:** Только администраторы

**Ограничения:** Нельзя изменить свою роль

**Тело запроса:**
```json
{
  "role": "admin"
}
```

**Доступные роли:** 'user', 'admin'

### 7. DELETE /api/users/:id - Удалить пользователя

**Права доступа:** Только администраторы

**Ограничения:** Нельзя удалить самого себя

### 8. POST /api/users/:id/avatar - Загрузить аватар

**Права доступа:** Сам пользователь или администратор

**Параметры:**
- Multipart form data с полем `avatar`

**Ограничения:**
- Максимальный размер: 5MB
- Форматы: JPEG, JPG, PNG, GIF, WebP
- Файлы сохраняются в `/public/uploads/avatars/`

## 🛡️ Безопасность

### Защитные механизмы:
1. **JWT токены** - Все endpoints требуют аутентификации
2. **Role-based доступ** - Разделение прав admin/user
3. **Self-modification protection** - Нельзя изменить/удалить/заблокировать самого себя
4. **Input validation** - Валидация всех входных данных
5. **SQL injection protection** - Prepared statements
6. **File upload security** - Проверка типов файлов и размеров

### Коды ошибок:
- `400` - Bad Request (невалидные данные)
- `401` - Unauthorized (не авторизован)
- `403` - Forbidden (недостаточно прав)
- `404` - Not Found (пользователь не найден)
- `409` - Conflict (username/email уже занят)
- `500` - Internal Server Error

## 📝 Примеры использования

### Получить список всех пользователей с фильтрацией:
```bash
curl -X GET "http://localhost:5000/api/users?role=user&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Обновить профиль:
```bash
curl -X PATCH "http://localhost:5000/api/users/USER_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"fullName":"New Name"}'
```

### Загрузить аватар:
```bash
curl -X POST "http://localhost:5000/api/users/USER_ID/avatar" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "avatar=@path/to/image.jpg"
```

## ✅ Статус модуля: ГОТОВ К ПРОДАКШЕНУ

Все 8 endpoints полностью реализованы и протестированы:
- ✅ Полная функциональность CRUD операций
- ✅ Продвинутая пагинация и фильтрация
- ✅ Загрузка файлов (аватары)
- ✅ Система безопасности и валидации
- ✅ Подробное логирование
- ✅ Обработка ошибок
