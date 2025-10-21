// Тест сброса пароля через email для USOF Forum API
// Запускать: node tests/reset-password-flow.test.js
// Требуется Node.js >=18

import fetch from 'node-fetch';

const API = 'http://localhost:5000/api';
const testEmail = 'testforum411@gmail.com';
const testUsername = 'testforum411';
const testPassword = 'TestPass123!';
const newPassword = 'NewPass456!';

async function run() {

  // 1. Регистрация рандомного пользователя
  const random = Math.floor(Math.random() * 100000);
  const regEmail = `testuser${random}@mailtrap.io`;
  const regUsername = `testuser${random}`;
  const regPassword = `TestPass${random}!`;
  let res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: regUsername,
      email: regEmail,
      password: regPassword,
      fullName: 'Random User'
    })
  });
  let json = await res.json();
  if (res.status === 201) {
    console.log('✅ Пользователь зарегистрирован:', regEmail);
  } else if (json.message && json.message.includes('already exists')) {
    console.log('ℹ️ Пользователь уже существует:', regEmail);
  } else {
    throw new Error('Ошибка регистрации: ' + JSON.stringify(json));
  }

  // 2. Запрос на сброс пароля
  res = await fetch(`${API}/auth/password-reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: regEmail })
  });
  json = await res.json();
  if (res.status === 200) {
    console.log('✅ Запрос на сброс пароля отправлен на email:', regEmail);
    console.log('ℹ️ Проверь Mailtrap Inbox, должен прийти код или ссылка для сброса пароля.');
  } else {
    throw new Error('Ошибка запроса сброса пароля: ' + JSON.stringify(json));
  }

  // 3. Дальнейшие шаги:
  console.log('\n➡️ После получения письма, скопируй токен из ссылки и выполни запрос на смену пароля:');
  console.log('POST /api/auth/reset-password/<token>');
  console.log(`Body: { "password": "${regPassword}" }`);
  console.log('Можно сделать это вручную через Postman, curl или отдельным скриптом.');
}

run().catch(e => {
  console.error('❌ Ошибка:', e.message);
  process.exit(1);
});
