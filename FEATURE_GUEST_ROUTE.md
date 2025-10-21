# 🔒 FEATURE: Guest Route Protection (Защита страниц для гостей)

## Описание
Предотвращение доступа авторизованных пользователей к страницам `/login` и `/register`. Если пользователь уже залогинен и пытается открыть эти страницы - автоматический редирект на главную.

## Проблема
**До исправления**:
- Авторизованный пользователь может открыть `/login` и `/register`
- Видит формы входа/регистрации хотя уже залогинен
- Плохой UX - непонятно зачем эти страницы авторизованному
- Можно случайно создать второй аккаунт

## Решение

### 1. **GuestRoute.jsx** - Новый route guard
Аналог `PrivateRoute`, но наоборот - для НЕавторизованных.

```javascript
const GuestRoute = () => {
  const { isAuthenticated, initialCheck } = useSelector((state) => state.auth);

  // Loader пока проверяем токен при старте
  if (initialCheck) {
    return <Loader />;
  }

  // Если авторизован - редирект на главную
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Если не авторизован - разрешить доступ
  return <Outlet />;
};
```

**Ключевые моменты**:
- `initialCheck` - флаг начальной проверки токена
- Показывается Loader пока проверяется JWT токен
- Редирект с `replace` (не создаёт запись в history)

### 2. **authSlice.js** - Добавлен `initialCheck` флаг

```javascript
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  initialCheck: true, // ← НОВОЕ: true пока не проверили токен
  error: null,
  // ...
};

// Новый action
reducers: {
  setInitialCheckDone: (state) => {
    state.initialCheck = false;
  },
  // ...
}

// В extraReducers
.addCase(getCurrentUser.fulfilled, (state, action) => {
  state.initialCheck = false; // ← Проверка завершена
  state.isAuthenticated = true;
})
.addCase(getCurrentUser.rejected, (state) => {
  state.initialCheck = false; // ← Проверка завершена (токен невалиден)
  state.isAuthenticated = false;
})
```

**Зачем `initialCheck`?**
- Избежать "flash of login page" для авторизованных пользователей
- При старте приложения нужно время чтобы проверить JWT токен
- Пока `initialCheck = true` - показываем loader на Guest Routes
- После проверки токена (success/fail) - `initialCheck = false`

### 3. **App.jsx** - Проверка токена при старте

```javascript
useEffect(() => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    // Если есть токен - проверяем его валидность
    dispatch(getCurrentUser());
  } else {
    // Если токена нет - сразу завершаем initialCheck
    dispatch(setInitialCheckDone());
  }
}, [dispatch]);
```

**Использование GuestRoute**:
```jsx
<Route element={<GuestRoute />}>
  <Route path="login" element={<LoginPage />} />
  <Route path="register" element={<RegisterPage />} />
</Route>
```

## Схема работы

### Сценарий 1: Неавторизованный пользователь открывает /login
```
User открывает /login
    ↓
initialCheck = true (по умолчанию)
    ↓
GuestRoute показывает Loader
    ↓
App.jsx проверяет localStorage.getItem('accessToken')
    ↓
Токена нет → dispatch(setInitialCheckDone())
    ↓
initialCheck = false
    ↓
isAuthenticated = false
    ↓
GuestRoute разрешает доступ
    ↓
✅ Показывается LoginPage
```

### Сценарий 2: Авторизованный пытается открыть /login
```
User залогинен и открывает /login
    ↓
initialCheck = true
    ↓
GuestRoute показывает Loader
    ↓
App.jsx находит токен в localStorage
    ↓
dispatch(getCurrentUser()) → GET /auth/me
    ↓
Backend возвращает user данные
    ↓
getCurrentUser.fulfilled срабатывает
    ↓
initialCheck = false, isAuthenticated = true
    ↓
GuestRoute видит isAuthenticated = true
    ↓
🔄 Редирект на "/" (главная)
```

### Сценарий 3: Перезагрузка страницы на /login (будучи залогиненным)
```
F5 на /login (токен в localStorage есть)
    ↓
initialCheck = true (state сбросился)
    ↓
GuestRoute показывает Loader (не LoginPage!)
    ↓
App.jsx → dispatch(getCurrentUser())
    ↓
Токен валиден → user загружен
    ↓
initialCheck = false, isAuthenticated = true
    ↓
🔄 Редирект на "/" (без flash of login form)
```

## Результат

### ✅ Успешные кейсы
1. **Неавторизованный открывает /login** → Видит форму входа ✅
2. **Неавторизованный открывает /register** → Видит форму регистрации ✅
3. **Авторизованный открывает /login** → Редирект на главную ✅
4. **Авторизованный открывает /register** → Редирект на главную ✅
5. **Перезагрузка /login будучи залогиненным** → Loader + редирект (без flash) ✅

### 🎯 Улучшения UX
- Нет доступа к auth страницам для залогиненных
- Loader при проверке токена (не flash of content)
- Автоматический редирект на главную
- Нельзя случайно создать второй аккаунт

## Тестирование

### Тест 1: Защита /login
1. Login как любой пользователь
2. В адресной строке ввести `/login`
3. **Ожидание**: Редирект на `/` (главная)

### Тест 2: Защита /register  
1. Будучи залогиненным, открыть `/register`
2. **Ожидание**: Редирект на `/` (главная)

### Тест 3: Перезагрузка на /login
1. Logout
2. Открыть `/login`
3. Login успешно
4. В адресной строке ещё раз открыть `/login`
5. **Ожидание**: Редирект на `/`

### Тест 4: Loader при initialCheck
1. Login как пользователь
2. Открыть DevTools → Network → Enable "Slow 3G"
3. F5 на странице `/login`
4. **Ожидание**: 
   - Показывается Loader (не форма логина)
   - После проверки токена → редирект на `/`

### Тест 5: Неавторизованный доступ
1. Logout
2. Очистить localStorage
3. Открыть `/login`
4. **Ожидание**: Видна форма логина (НЕ редирект)

## Файлы изменены
- `front/src/components/routes/GuestRoute.jsx` - новый компонент (создан)
- `front/src/App.jsx` - добавлен GuestRoute для /login и /register, проверка токена при старте
- `front/src/store/slices/authSlice.js` - добавлен `initialCheck` флаг и `setInitialCheckDone` action

## Связанные фичи
- `PrivateRoute.jsx` - защита приватных страниц (обратная логика)
- `AdminRoute.jsx` - защита админских страниц
- JWT токен проверка при старте приложения

## Дата реализации
15 октября 2025
