# 📖 Форум для чайников - Как всё работает

*Простое объяснение бэкенда форума для фронтенд разработчиков*

---

## 🤔 Что такое этот проект?

Это **бэкенд** (серверная часть) для форума типа StackOverflow. Твой фронтенд будет отправлять запросы к этому серверу, а сервер будет отвечать данными в формате JSON.

**Простыми словами:** Ты делаешь сайт, а этот код - это "мозги" сайта, которые хранят данные и выполняют логику.

---

## 📁 Что за файлы и папки?

### 🏠 **Главные файлы (в корне):**

#### `index.js` - Главный файл
```javascript
// Это "сердце" всего проекта
// Когда ты запускаешь npm start - запускается этот файл
// Он создает сервер на порту 5000
```
**Что делает:** Создает Express сервер, подключает все модули, настраивает CORS

#### `config.js` - Настройки
```javascript
// Здесь хранятся все настройки: 
// - к какой базе подключаться
// - какой порт использовать  
// - секретные ключи для JWT
```
**Что делает:** Читает переменные из .env файлов и экспортирует их

---

### 🗄️ **Папка `db/` - База данных**

#### `connection.js` - Подключение к MySQL
```javascript
// Подключается к базе данных MySQL
// Экспортирует объект db для выполнения запросов
```
**Как использовать:**
```javascript
import { db } from './db/connection.js';
const users = await db.query('SELECT * FROM users');
```

#### `schema.sql` - Структура таблиц
```sql
-- Здесь описано как выглядят все таблицы в базе
-- 7 таблиц: users, posts, comments, categories, likes, post_categories, refresh_tokens
```
**Простыми словами:** Это как чертеж того, какие "ящики" есть в базе данных

#### `init-test-data.js` - Тестовые данные
```javascript
// Создает админа и несколько тестовых пользователей
// Админ: username="admin", password="admin123"
```

---

### 🔧 **Папка `middleware/` - Промежуточные функции**

Это как "охранники" на входе - проверяют, можно ли пользователю делать то, что он хочет.

#### `auth.js` - Проверка авторизации
```javascript
// requireAuth - проверяет, что пользователь залогинен
// requireAdmin - проверяет, что пользователь админ

// Как работает:
app.get('/api/users', requireAuth, (req, res) => {
  // req.user - информация о текущем пользователе
  // req.user.id, req.user.username, req.user.role
});
```

#### `validation.js` - Проверка данных
```javascript
// Проверяет что email правильный, пароль надежный и т.д.
```

#### `upload.js` - Загрузка файлов
```javascript
// Обрабатывает загрузку аватаров и картинок
// Проверяет размер, тип файла
```

---

### 🛠️ **Папка `utils/` - Полезные функции**

#### `ValidationUtils.js` - Проверки
```javascript
// Простые функции для проверки данных:
ValidationUtils.isValidEmail('test@mail.com') // true/false
ValidationUtils.isValidPassword('123456') // false (слабый)
ValidationUtils.sanitizeString('<script>alert()') // безопасная строка
```

#### `JWTUtils.js` - Токены
```javascript
// Создает и проверяет JWT токены для авторизации
JWTUtils.generateAccessToken(user) // создает токен на 15 минут
JWTUtils.verifyAccessToken(token) // проверяет токен
```

#### `PasswordUtils.js` - Пароли
```javascript
// Хеширует и проверяет пароли
PasswordUtils.hashPassword('123456') // создает хеш пароля
PasswordUtils.comparePassword('123456', hash) // сравнивает пароль с хешем
```

---

## 📦 **Папка `modules/` - Основная логика**

Каждый модуль = одна "фича" сайта (авторизация, пользователи, посты и т.д.)

### 🏗️ **Структура каждого модуля:**

```
Auth/
├── Auth.controller.js  # API роуты (что происходит когда приходит запрос)
├── Auth.service.js     # Бизнес-логика (основная логика работы) 
├── Auth.model.js       # Работа с базой данных
├── Auth.constants.js   # Константы (сообщения об ошибках, настройки)
└── Auth.module.js      # Объединяет все роуты модуля
```

---

### 🔐 **Модуль `Auth/` - Авторизация**

#### `Auth.controller.js` - API роуты
```javascript
// Здесь описаны все URL для авторизации:

router.post('/auth/register', async (req, res) => {
  // POST /api/auth/register - регистрация
  // Принимает: username, email, password, fullName
  // Возвращает: сообщение об успехе
});

router.post('/auth/login', async (req, res) => {
  // POST /api/auth/login - вход
  // Принимает: usernameOrEmail, password  
  // Возвращает: информацию о пользователе + устанавливает cookies
});
```

#### `Auth.service.js` - Логика авторизации
```javascript
class AuthService {
  static async register(userData) {
    // 1. Проверяет что такого пользователя нет
    // 2. Хеширует пароль  
    // 3. Сохраняет в базу
    // 4. Отправляет email для подтверждения
  }
  
  static async login(credentials) {
    // 1. Ищет пользователя по email/username
    // 2. Проверяет пароль
    // 3. Создает JWT токены
    // 4. Возвращает данные пользователя
  }
}
```

#### `Auth.model.js` - Запросы к базе
```javascript
class AuthModel {
  static async createUser(userData) {
    // INSERT INTO users (username, email, password, ...) VALUES (?, ?, ?, ...)
  }
  
  static async getUserByEmail(email) {
    // SELECT * FROM users WHERE email = ?
  }
}
```

#### `Auth.constants.js` - Сообщения и настройки
```javascript
export const AUTH_MESSAGES = {
  REGISTRATION_SUCCESS: 'User registered successfully',
  INVALID_CREDENTIALS: 'Invalid username or password',
  USER_NOT_FOUND: 'User not found'
};

export const JWT_EXPIRES = {
  ACCESS_TOKEN: '15m',
  REFRESH_TOKEN: '7d'
};
```

---

### 👥 **Модуль `Users/` - Пользователи**

#### Основные роуты:
```javascript
GET    /api/users           // Список всех пользователей (только админ)
GET    /api/users/:id       // Профиль конкретного пользователя  
PATCH  /api/users/:id       // Обновить профиль
POST   /api/users/:id/avatar // Загрузить аватар
PATCH  /api/users/:id/block  // Заблокировать пользователя (админ)
PATCH  /api/users/:id/role   // Изменить роль (админ)
DELETE /api/users/:id       // Удалить пользователя (админ)
GET    /api/users/stats     // Статистика (админ)
```

#### Как работают права доступа:
```javascript
// Каждый роут проверяет права:

// Только авторизованные
router.get('/users/:id', requireAuth, async (req, res) => {
  // req.user - данные текущего пользователя
});

// Только админы  
router.get('/users', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Нет прав доступа' });
  }
});

// Только сам пользователь или админ
router.patch('/users/:id', requireAuth, async (req, res) => {
  if (req.user.id !== req.params.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Можно редактировать только свой профиль' });
  }
});
```

---

## 🌐 **Как работают API запросы?**

### 📤 **Что отправляет фронтенд:**

#### Регистрация:
```javascript
fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include', // Важно! Для cookies
  body: JSON.stringify({
    username: 'johndoe',
    email: 'john@example.com', 
    password: 'SecurePass123!',
    fullName: 'John Doe'
  })
});
```

#### Логин:
```javascript
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    usernameOrEmail: 'johndoe',
    password: 'SecurePass123!'
  })
});
```

#### Получение списка пользователей:
```javascript
fetch('http://localhost:5000/api/users?page=1&limit=10&search=john', {
  method: 'GET',
  credentials: 'include' // Токены передаются автоматически через cookies
});
```

### 📥 **Что возвращает бэкенд:**

#### Успешный ответ:
```json
{
  "success": true,
  "message": "User logged in successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "username": "johndoe",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "avatarUrl": "/uploads/avatars/avatar-123.png"
  }
}
```

#### Ошибка:
```json
{
  "success": false,
  "message": "Invalid username or password"
}
```

---

## 🔑 **Как работает авторизация?**

### 1. **Пользователь логинится**
```
Фронтенд → POST /api/auth/login → Бэкенд
                                     ↓
                              Проверяет пароль
                                     ↓
                              Создает JWT токены
                                     ↓  
                              Устанавливает cookies
                                     ↓
Фронтенд ← Данные пользователя ← Бэкенд
```

### 2. **Последующие запросы**
```
Фронтенд → GET /api/users (с cookies) → Бэкенд
                                           ↓
                                    middleware проверяет токен
                                           ↓
                                    Добавляет req.user  
                                           ↓
                                    Выполняет запрос
                                           ↓
Фронтенд ← Данные ← Бэкенд
```

### 3. **Токены в cookies**
```javascript
// Автоматически устанавливаются при логине:
// accessToken - живет 15 минут
// refreshToken - живет 7 дней

// Автоматически обновляются при каждом запросе
// Автоматически удаляются при логауте
```

---

## 🗄️ **Как устроена база данных?**

### 👤 **Таблица users (пользователи)**
```sql
id          - UUID пользователя  
username    - Никнейм (уникальный)
email       - Email (уникальный)
password    - Хеш пароля
fullName    - Полное имя
avatarUrl   - Ссылка на аватар  
rating      - Рейтинг пользователя
role        - Роль: 'user' или 'admin'
isBlocked   - Заблокирован ли (true/false)
createdAt   - Дата регистрации
```

### 📝 **Таблица posts (посты)**
```sql
id          - UUID поста
authorId    - ID автора (связь с users.id)
title       - Заголовок поста
content     - Текст поста  
images      - JSON массив картинок
status      - Статус: 'active', 'inactive', 'blocked'
createdAt   - Дата создания
```

### 💬 **Таблица comments (комментарии)**
```sql
id          - UUID комментария
authorId    - ID автора
postId      - ID поста
content     - Текст комментария
status      - Статус: 'active', 'blocked'
createdAt   - Дата создания
```

### 👍 **Таблица likes (лайки)**
```sql
id          - UUID лайка
authorId    - Кто поставил лайк
entityId    - ID поста или комментария  
entityType  - 'post' или 'comment'
type        - 'like' или 'dislike'
```

---

## 🚀 **Как запустить проект?**

### 1. **Установка:**
```bash
cd forum/back
npm install
```

### 2. **Настройка базы данных:**
```bash
# Убедись что MySQL запущен
# Создай файл .env.local со своими настройками:

DB_HOST=localhost
DB_PORT=3306  
DB_USER=root
DB_PASSWORD=твой_пароль
DB_NAME=forum_local

JWT_SECRET=any-secret-key-123
JWT_REFRESH_SECRET=another-secret-456
```

### 3. **Создание базы:**
```bash
npm run db:create  # Создает таблицы
npm run db:seed    # Добавляет тестовых пользователей
```

### 4. **Запуск:**
```bash
npm start
```

### 5. **Проверка:**
```bash
# Открой в браузере:
http://localhost:5000/api

# Должен вернуть:
{"message": "Welcome to USOF Forum API!"}
```

---

## 🐛 **Что делать если что-то не работает?**

### **Ошибки базы данных:**
```bash
# Если пишет "Can't connect to MySQL":
1. Убедись что MySQL запущен
2. Проверь настройки в .env.local
3. Попробуй подключиться через MySQL Workbench с теми же настройками
```

### **Ошибки авторизации:**
```bash
# Если пишет "Access token required":
1. Убедись что отправляешь credentials: 'include' 
2. Проверь что домены совпадают (localhost:3000 → localhost:5000)
3. Попробуй перелогиниться
```

### **Ошибки 403 Forbidden:**
```bash
# Если пишет "Insufficient permissions":
1. Убедись что пользователь залогинен
2. Для админских функций нужна роль 'admin'
3. Проверь что не пытаешься изменить чужие данные
```

### **Проблемы с файлами:**
```bash
# Если не грузятся аватары:
1. Убедись что папка public/uploads/avatars существует
2. Проверь размер файла (не больше 5MB)
3. Проверь тип файла (только картинки)
```

---

## 🎯 **Что уже готово и работает?**

### ✅ **Готово (можно использовать):**

#### **Авторизация (8 функций):**
- ✅ Регистрация пользователей
- ✅ Вход/выход из системы
- ✅ Автоматическое обновление токенов
- ✅ Сброс пароля через email
- ✅ Подтверждение email
- ✅ Получение данных текущего пользователя

#### **Пользователи (8 функций):**
- ✅ Просмотр списка пользователей (с поиском, фильтрами)
- ✅ Просмотр профиля любого пользователя
- ✅ Редактирование своего профиля
- ✅ Загрузка аватара
- ✅ Блокировка пользователей (админ)
- ✅ Изменение ролей (админ)
- ✅ Удаление пользователей (админ)
- ✅ Статистика пользователей (админ)

### 🔄 **Что планируется:**
- **Посты** - создание, редактирование, удаление
- **Комментарии** - комментирование постов
- **Лайки** - лайки к постам и комментариям
- **Категории** - группировка постов

---

## 💡 **Полезные фишки для фронтенда:**

### **Автоматическое обновление токенов:**
```javascript
// Не нужно ничего делать вручную!
// При каждом запросе токены обновляются автоматически
// Если токен истек - бэкенд сам его обновит

fetch('/api/users', { credentials: 'include' })
// ↑ Всегда добавляй это для работы с cookies
```

### **Обработка ошибок:**
```javascript
const response = await fetch('/api/users', {
  credentials: 'include'
});

const data = await response.json();

if (data.success) {
  // Успех - используй data.data
  console.log('Пользователи:', data.data);
} else {
  // Ошибка - покажи data.message
  alert('Ошибка: ' + data.message);
}
```

### **Загрузка файлов:**
```javascript
const formData = new FormData();
formData.append('avatar', fileInput.files[0]);

fetch('/api/users/123/avatar', {
  method: 'POST',
  credentials: 'include',
  body: formData // Не добавляй Content-Type для FormData!
});
```

### **Пагинация:**
```javascript
// Получить первые 10 пользователей
fetch('/api/users?page=1&limit=10', { credentials: 'include' })

// Поиск пользователей  
fetch('/api/users?search=john&role=user', { credentials: 'include' })

// Сортировка
fetch('/api/users?sortBy=rating&sortOrder=DESC', { credentials: 'include' })
```

---

## 🎉 **Резюме для фронтендера:**

1. **Сервер работает на `localhost:5000`**
2. **Все API начинаются с `/api/`**
3. **Авторизация через cookies** - просто добавляй `credentials: 'include'`
4. **Ответы всегда в формате `{success, message, data}`**
5. **Ошибки возвращают HTTP статус + описание в `message`**
6. **16 endpoints готовы к использованию**
7. **Админ для тестов: `admin` / `admin123`**

**Просто делай запросы к API и получай JSON ответы - всё остальное бэкенд сделает за тебя!** 🚀
