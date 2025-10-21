# 🔐 Логика сброса пароля

## Текущая реализация (Разработка)

### Как работает сейчас:

1. **Запрос сброса пароля** (`POST /api/auth/password-reset`)
   - Пользователь вводит email
   - Система проверяет существование пользователя с этим email
   - Генерируется токен сброса (32 байта, hex-формат)
   - Токен сохраняется в БД с временем истечения (1 час)
   - В development режиме токен возвращается в ответе API
   - В консоли сервера выводится: `Password reset token for email: token`

2. **Сброс пароля по токену** (`POST /api/auth/password-reset/:token`)
   - Пользователь вводит токен и новый пароль
   - Система проверяет действительность токена и его срок
   - Пароль хешируется и обновляется в БД
   - Токен сброса удаляется
   - Все активные сессии пользователя удаляются для безопасности

### Структура БД для сброса:

```sql
-- В таблице users:
resetPasswordToken VARCHAR(255) NULL,
resetPasswordExpires DATETIME NULL
```

### Текущий процесс тестирования:

1. Вводите email в форме "Reset Password"
2. Получаете токен в консоли браузера или в ответе API
3. Копируете токен в поле "Reset Token"
4. Вводите новый пароль
5. Нажимаете "Reset Password"

---

## Продакшн реализация

### Что изменится:

1. **Email сервис**
   ```javascript
   // Вместо console.log добавится отправка email
   import nodemailer from 'nodemailer';
   
   // В AuthService.requestPasswordReset:
   await EmailService.sendPasswordResetEmail(user.email, resetToken);
   
   // Токен НЕ возвращается в API ответе
   return { message: AUTH_MESSAGES.PASSWORD_RESET_SENT };
   ```

2. **Email шаблон**
   ```html
   <!DOCTYPE html>
   <html>
   <head>
       <title>Password Reset - Forum</title>
   </head>
   <body>
       <h2>Password Reset Request</h2>
       <p>Click the link below to reset your password:</p>
       <a href="https://yourforum.com/reset-password?token=${token}">
           Reset Password
       </a>
       <p>This link expires in 1 hour.</p>
       <p>If you didn't request this, please ignore this email.</p>
   </body>
   </html>
   ```

3. **Frontend изменения**
   ```javascript
   // Убрать показ токена в интерфейсе
   // Добавить отдельную страницу /reset-password?token=xxx
   
   // В router или отдельной странице:
   const urlParams = new URLSearchParams(window.location.search);
   const token = urlParams.get('token');
   ```

### Продакшн настройки:

#### 1. Email сервис (nodemailer):
```javascript
// config/email.js
export const emailConfig = {
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
};
```

#### 2. Environment variables:
```env
# .env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Или для других провайдеров:
# SendGrid, Mailgun, Amazon SES, etc.
```

#### 3. Rate limiting:
```javascript
// Ограничение запросов сброса пароля
const resetAttempts = new Map();

// В AuthService.requestPasswordReset:
const attempts = resetAttempts.get(email) || 0;
if (attempts >= 3) {
  throw new Error('Too many reset attempts. Try again in 15 minutes.');
}
resetAttempts.set(email, attempts + 1);
```

### Полный продакшн flow:

1. **Пользователь запрашивает сброс:**
   - Вводит email на странице забытого пароля
   - Система отправляет email с ссылкой (не показывает токен)
   - Показывается: "Check your email for reset instructions"

2. **Пользователь получает email:**
   - Открывает email
   - Кликает по ссылке: `https://forum.com/reset-password?token=abc123`

3. **Пользователь на странице сброса:**
   - Видит форму с полем нового пароля
   - Токен автоматически извлекается из URL
   - Вводит новый пароль и подтверждает

4. **Система обновляет пароль:**
   - Проверяет токен
   - Обновляет пароль
   - Удаляет все сессии
   - Перенаправляет на страницу входа

### Дополнительная безопасность в продакшне:

1. **Логирование:**
   ```javascript
   // Логировать все попытки сброса
   console.log(`Password reset requested for ${email} from IP ${req.ip}`);
   console.log(`Password reset completed for user ${userId}`);
   ```

2. **Уведомления:**
   ```javascript
   // Уведомлять о успешном сбросе пароля
   await EmailService.sendPasswordChangeNotification(user.email);
   ```

3. **Время жизни токена:**
   ```javascript
   // Сократить время до 30 минут в продакшне
   const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 минут
   ```

---

## Что нужно добавить для продакшна:

1. **Email сервис** - установить nodemailer и настроить SMTP
2. **Email шаблоны** - создать красивые HTML шаблоны
3. **Frontend роутинг** - добавить страницу reset-password
4. **Rate limiting** - ограничить количество запросов
5. **Мониторинг** - логировать все действия по безопасности
6. **Environment конфиг** - вынести настройки в переменные окружения

### Команды для установки зависимостей:

```bash
# Backend
npm install nodemailer
npm install @types/nodemailer  # если используете TypeScript

# Frontend (если нужен роутинг)
npm install react-router-dom  # для React
# или
npm install vue-router        # для Vue
# или просто vanilla JS с History API
```
