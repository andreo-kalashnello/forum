# 🎨 USOF Forum Frontend

React-приложение для форума вопросов и ответов (аналог StackOverflow).

## 🚀 Технологии

- ⚛️ React 18
- 🔄 Redux Toolkit
- 🛣️ React Router v6
- 📡 Axios
- 📝 React Hook Form
- ✅ Yup (валидация)
- 🖼️ React Quill (редактор)
- ⚡ Vite (сборщик)

## 📦 Установка

```bash
# Установка зависимостей
npm install

# Запуск dev сервера
npm start

# Сборка для production
npm run build

# Предпросмотр production сборки
npm run preview
```

## 🌐 Структура проекта

```
src/
├── api/                # API сервисы
│   ├── axios.config.js
│   ├── auth.api.js
│   ├── users.api.js
│   ├── posts.api.js
│   ├── categories.api.js
│   ├── comments.api.js
│   ├── likes.api.js
│   └── favorites.api.js
├── components/         # React компоненты
│   ├── layout/        # Header, Footer, Layout
│   └── routes/        # PrivateRoute, AdminRoute
├── pages/             # Страницы приложения
│   ├── Auth/          # Вход, регистрация
│   ├── Home/          # Главная страница
│   ├── Post/          # Посты
│   ├── Profile/       # Профиль
│   ├── Categories/    # Категории
│   ├── Favorites/     # Избранное
│   ├── Admin/         # Админ панель
│   └── NotFound/      # 404
├── store/             # Redux store
│   ├── slices/
│   └── store.js
├── styles/            # Глобальные стили
└── App.jsx            # Главный компонент
```

## 🔧 Конфигурация

Создайте файл `.env` в корне проекта:

```env
VITE_API_URL=http://localhost:5000/api
```

## 📱 Статус разработки

### ✅ Фаза 1: Настройка проекта (ЗАВЕРШЕНА)
- ✅ Vite конфигурация
- ✅ Redux Store настроен
- ✅ React Router настроен
- ✅ Axios с interceptors
- ✅ API сервисы для всех модулей (55 endpoints)
- ✅ Базовая структура папок
- ✅ Layout (Header, Footer)
- ✅ Аутентификация (Login, Register)
- ✅ Protected Routes

### 🔄 Следующие фазы:
- 🔜 Фаза 2: Полная аутентификация (password reset)
- 🔜 Фаза 3: Главная страница и посты
- 🔜 Фаза 4: Профиль пользователя
- 🔜 Фаза 5: Категории
- 🔜 Фаза 6: Комментарии
- 🔜 Фаза 7: Лайки/дизлайки
- 🔜 Фаза 8: Избранное
- 🔜 Фаза 9: UI/UX улучшения
- 🔜 Фаза 10: Админ панель
- 🔜 Фаза 11: Оптимизация

## 🔗 API Интеграция

Фронтенд интегрирован с бэкенд API на `http://localhost:5000/api`.

### Модули API:
- ✅ Auth (8 endpoints)
- ✅ Users (8 endpoints)
- ✅ Posts (9 endpoints)
- ✅ Categories (6 endpoints)
- ✅ Comments (8 endpoints)
- ✅ Likes (8 endpoints)
- ✅ Favorites (8 endpoints)

**Итого: 55 API endpoints**

## 🎯 Основные возможности

### Реализовано:
- ✅ JWT аутентификация
- ✅ Автообновление access токена
- ✅ Protected routes
- ✅ Admin routes
- ✅ Базовый Layout (Header + Footer)
- ✅ Формы входа и регистрации
- ✅ Валидация форм

### В разработке:
- 🔄 CRUD операции для постов
- 🔄 Система комментариев
- 🔄 Лайки/дизлайки
- 🔄 Избранное
- 🔄 Профиль пользователя
- 🔄 Админ панель

## 🚀 Запуск

1. Убедитесь, что бэкенд запущен на порту 5000
2. Установите зависимости: `npm install`
3. Запустите dev сервер: `npm start`
4. Откройте браузер: `http://localhost:3000`

## 👨‍💻 Автор

andreo-kalashnello

## 📄 Лицензия

ISC
