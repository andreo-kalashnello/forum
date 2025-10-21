# 🏗️ USOF Backend - Архитектура и Логика работы

## 📖 Содержание
1. [Общее описание](#общее-описание)
2. [Архитектура системы](#архитектура-системы)
3. [База данных](#база-данных)
4. [Auth система](#auth-система)
5. [API Endpoints](#api-endpoints)
6. [Middleware и безопасность](#middleware-и-безопасность)
7. [Утилиты и хелперы](#утилиты-и-хелперы)
8. [Обработка ошибок](#обработка-ошибок)
9. [Планы развития](#планы-развития)

---

## 🎯 Общее описание

**USOF (User Stack Overflow Forum)** - это backend API для форума в стиле Stack Overflow, построенный на Node.js + Express + MySQL.

### Ключевые особенности:
- **MVC архитектура** - разделение логики на Model, View (API), Controller
- **JWT аутентификация** - Access + Refresh токены с HttpOnly cookies
- **Модульная структура** - каждый функциональный блок в отдельном модуле
- **Безопасность** - валидация, санитизация, хеширование паролей
- **RESTful API** - стандартные HTTP методы и коды ответов

---

## 🏛️ Архитектура системы

### Структура проекта:
```
back/
├── index.js                 # Точка входа, настройка Express
├── config.js               # Конфигурация приложения
├── db/                     # База данных
│   ├── database.js         # Подключение к MySQL
│   ├── schema.sql          # SQL схема таблиц
│   └── seed.sql           # Тестовые данные
├── modules/               # Функциональные модули
│   └── Auth/              # Модуль аутентификации
│       ├── Auth.controller.js
│       ├── Auth.service.js
│       ├── Auth.model.js
│       └── Auth.constants.js
├── middleware/            # Express middleware
│   ├── index.js
│   ├── auth.middleware.js
│   └── validation.middleware.js
├── utils/                # Утилиты
│   ├── index.js
│   ├── jwt.utils.js
│   ├── password.utils.js
│   └── validation.utils.js
└── public/              # Статические файлы
    └── uploads/         # Загруженные файлы
```

### Принцип MVC:

**Model** (`*.model.js`)
- Работа с базой данных
- SQL запросы и валидация данных
- Возвращает чистые данные

**Controller** (`*.controller.js`)
- Express роуты и обработчики
- Валидация входящих данных
- Обработка ошибок и ответы клиенту

**Service** (`*.service.js`)
- Бизнес-логика приложения
- Обработка и трансформация данных
- Взаимодействие между моделями

---

## 🗄️ База данных

### Схема MySQL:

```sql
-- Пользователи
users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) UNIQUE,
  password VARCHAR(255),
  fullName VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  avatarUrl VARCHAR(500),
  rating INT DEFAULT 0,
  role ENUM('user', 'admin') DEFAULT 'user',
  isBlocked BOOLEAN DEFAULT false,
  emailVerified BOOLEAN DEFAULT false,
  resetPasswordToken VARCHAR(255),
  resetPasswordExpires DATETIME,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)

-- Сессии пользователей (Refresh токены)
user_sessions (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36),
  refreshToken VARCHAR(500),
  userAgent VARCHAR(500),
  ipAddress VARCHAR(45),
  expiresAt DATETIME,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
)

-- Категории постов
categories (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(100) UNIQUE,
  description TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)

-- Посты
posts (
  id VARCHAR(36) PRIMARY KEY,
  authorId VARCHAR(36),
  title VARCHAR(200),
  content TEXT,
  status ENUM('active', 'inactive') DEFAULT 'active',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE
)

-- Связь постов и категорий (many-to-many)
post_categories (
  postId VARCHAR(36),
  categoryId VARCHAR(36),
  PRIMARY KEY (postId, categoryId),
  FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
)

-- Комментарии
comments (
  id VARCHAR(36) PRIMARY KEY,
  authorId VARCHAR(36),
  postId VARCHAR(36),
  content TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE
)

-- Лайки/дизлайки
likes (
  id VARCHAR(36) PRIMARY KEY,
  authorId VARCHAR(36),
  postId VARCHAR(36),
  commentId VARCHAR(36),
  type ENUM('like', 'dislike'),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (commentId) REFERENCES comments(id) ON DELETE CASCADE
)
```

### Особенности БД:
- **UUID как PK** - уникальные строковые идентификаторы
- **Foreign Keys** - целостность данных с CASCADE удалением
- **Enum типы** - строгая типизация для статусов и ролей
- **Timestamps** - автоматическое отслеживание времени создания/обновления

---

## 🔐 Auth система

### Архитектура аутентификации:

**Двойные JWT токены:**
- **Access Token** (15 минут) - для API запросов
- **Refresh Token** (7 дней) - для обновления Access токена

**HttpOnly Cookies:**
```javascript
// Токены устанавливаются как httpOnly cookies
res.cookie('accessToken', token, {
  httpOnly: true,        // Недоступен из JavaScript
  secure: true,         // Только HTTPS (в продакшне)
  sameSite: 'strict',   // CSRF защита
  maxAge: 15 * 60 * 1000 // 15 минут
});
```

### Процесс аутентификации:

1. **Регистрация** (`POST /api/auth/register`)
   ```javascript
   // 1. Валидация данных
   ValidationUtils.isValidUsername(username)
   ValidationUtils.isValidEmail(email)
   PasswordUtils.validatePassword(password)
   
   // 2. Проверка уникальности
   await AuthModel.checkUserExists(username, email)
   
   // 3. Хеширование пароля
   const hashedPassword = await PasswordUtils.hashPassword(password)
   
   // 4. Создание пользователя
   await AuthModel.createUser({...})
   ```

2. **Вход** (`POST /api/auth/login`)
   ```javascript
   // 1. Поиск пользователя
   const user = await AuthModel.findUserByUsernameOrEmail(usernameOrEmail)
   
   // 2. Проверка пароля
   await PasswordUtils.comparePasswords(password, user.password)
   
   // 3. Генерация токенов
   const accessToken = JWTUtils.generateAccessToken(user.id, user.username, user.role)
   const refreshToken = JWTUtils.generateRefreshToken(user.id, user.username, user.role)
   
   // 4. Сохранение refresh токена
   await AuthModel.saveRefreshToken({...})
   
   // 5. Установка cookies
   res = JWTUtils.generateHttpOnlyCookie(res, accessToken, refreshToken)
   ```

3. **Обновление токена** (`POST /api/auth/refresh`)
   ```javascript
   // 1. Извлечение refresh токена из cookie
   // 2. Проверка валидности в БД
   // 3. Генерация новых токенов
   // 4. Обновление сессии в БД
   ```

### Middleware защиты:

**requireAuth** - проверка Access токена
```javascript
// Извлекает и проверяет Access токен
// Добавляет данные пользователя в req.user
// Используется для защищенных роутов
```

**requireRefreshToken** - проверка Refresh токена
```javascript
// Извлекает Refresh токен из cookie
// Добавляет токен в req.refreshToken
// Используется для обновления токенов
```

**requireAdmin** - проверка роли администратора
```javascript
// Проверяет, что user.role === 'admin'
// Используется для административных действий
```

---

## 🛠️ API Endpoints

### Auth модуль:

| Method | Endpoint | Middleware | Описание |
|--------|----------|------------|----------|
| POST | `/api/auth/register` | - | Регистрация нового пользователя |
| POST | `/api/auth/login` | - | Вход в систему |
| POST | `/api/auth/logout` | requireAuth | Выход из системы |
| POST | `/api/auth/refresh` | requireRefreshToken | Обновление токенов |
| GET | `/api/auth/me` | requireAuth | Информация о текущем пользователе |
| POST | `/api/auth/password-reset` | - | Запрос сброса пароля |
| POST | `/api/auth/password-reset/:token` | - | Сброс пароля по токену |
| POST | `/api/auth/cleanup-sessions` | requireAuth + admin | Очистка просроченных сессий |

### Планируемые модули:

**Users** (`/api/users`)
- GET `/` - список пользователей
- GET `/:id` - профиль пользователя
- PUT `/:id` - обновление профиля
- DELETE `/:id` - удаление пользователя (admin)

**Posts** (`/api/posts`)
- GET `/` - список постов с фильтрацией
- POST `/` - создание поста
- GET `/:id` - просмотр поста
- PUT `/:id` - редактирование поста
- DELETE `/:id` - удаление поста

**Categories** (`/api/categories`)
- GET `/` - список категорий
- POST `/` - создание категории (admin)
- PUT `/:id` - редактирование (admin)
- DELETE `/:id` - удаление (admin)

**Comments** (`/api/comments`)
- GET `/post/:postId` - комментарии к посту
- POST `/` - создание комментария
- PUT `/:id` - редактирование
- DELETE `/:id` - удаление

**Likes** (`/api/likes`)
- POST `/post/:postId` - лайк/дизлайк поста
- POST `/comment/:commentId` - лайк/дизлайк комментария
- DELETE `/:id` - удаление лайка

---

## 🛡️ Middleware и безопасность

### Валидация и санитизация:

**ValidationUtils:**
```javascript
// Валидация username (3-50 символов, только буквы, цифры, _)
isValidUsername(username)

// Валидация email (стандартный email формат)
isValidEmail(email)

// Санитизация строк (удаление HTML тегов)
sanitizeString(input)

// Генерация UUID v4
generateId()
```

**PasswordUtils:**
```javascript
// Валидация пароля (мин 8 символов, буквы, цифры, спецсимволы)
validatePassword(password)

// Хеширование с bcrypt (12 раундов)
hashPassword(password)

// Сравнение паролей
comparePasswords(plaintext, hash)
```

### Безопасность:

**CORS настройки:**
```javascript
// Только с localhost:3000 (frontend)
origin: ['http://localhost:3000'],
credentials: true  // Для cookies
```

**Rate Limiting** (планируется):
```javascript
// Ограничение запросов на IP
// Защита от брute-force атак
// Особые ограничения для auth endpoints
```

**SQL Injection защита:**
```javascript
// Все запросы через prepared statements
await db.query('SELECT * FROM users WHERE id = ?', [userId])
```

---

## 🔧 Утилиты и хелперы

### JWTUtils:
```javascript
// Генерация Access токена (15 мин)
generateAccessToken(userId, username, role)

// Генерация Refresh токена (7 дней)
generateRefreshToken(userId, username, role)

// Проверка токена
verifyToken(token)

// Установка HttpOnly cookies
generateHttpOnlyCookie(res, accessToken, refreshToken)

// Очистка cookies
clearHttpOnlyCookie(res)
```

### Конфигурация:
```javascript
// config.js - все настройки приложения
export const config = {
  port: process.env.PORT || 5000,
  jwt: {
    secret: process.env.JWT_SECRET,
    accessTokenExpiry: '15m',
    refreshTokenExpiry: '7d'
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'forum_user',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'forum_local'
  }
}
```

---

## ⚠️ Обработка ошибок

### Структура ошибок:
```javascript
// Все ошибки содержат:
{
  message: "Human readable error message",
  status: 400, // HTTP status code
  success: false
}
```

### Типы ошибок:
- **400 Bad Request** - неверные данные от клиента
- **401 Unauthorized** - требуется аутентификация
- **403 Forbidden** - недостаточно прав
- **404 Not Found** - ресурс не найден
- **409 Conflict** - конфликт данных (уже существует)
- **500 Internal Server Error** - ошибка сервера

### Логирование:
```javascript
// Все операции логируются с emoji
console.log('📝 Registration attempt:', { username, email });
console.log('✅ Registration successful:', { userId, username });
console.error('❌ Registration failed:', error.message);
```

---

## 🚀 Планы развития

### Фаза 1 (Текущая) - Auth система ✅
- [x] Регистрация и вход
- [x] JWT токены с refresh
- [x] Сброс пароля
- [x] Middleware защиты
- [x] Валидация и безопасность

### Фаза 2 - Пользователи и профили
- [ ] Модуль Users
- [ ] Загрузка аватаров
- [ ] Редактирование профилей
- [ ] Система рейтингов

### Фаза 3 - Контент
- [ ] Модуль Posts
- [ ] Модуль Categories
- [ ] Модуль Comments
- [ ] Система лайков/дизлайков

### Фаза 4 - Расширенные функции
- [ ] Поиск и фильтрация
- [ ] Email уведомления
- [ ] File uploads
- [ ] Rate limiting

### Фаза 5 - Оптимизация
- [ ] Кеширование (Redis)
- [ ] Database индексы
- [ ] API документация (Swagger)
- [ ] Unit тесты

---

## 📊 Метрики и мониторинг

### Логи операций:
- Все auth операции (вход, выход, регистрация)
- Ошибки безопасности
- Попытки несанкционированного доступа
- Database операции с временными метками

### Планируемый мониторинг:
- Response time для API endpoints
- Количество активных пользователей
- Ошибки и их частота
- Database performance metrics

---

## 🏁 Заключение

USOF Backend представляет собой масштабируемую архитектуру для форума с акцентом на безопасность и производительность. Модульная структура позволяет легко добавлять новые функции, а использование современных практик обеспечивает надежность системы.

**Ключевые преимущества:**
- Безопасная JWT аутентификация
- Модульная MVC архитектура
- Comprehensive валидация данных
- Готовность к масштабированию
- Подробное логирование
- Планомерное развитие функциональности
