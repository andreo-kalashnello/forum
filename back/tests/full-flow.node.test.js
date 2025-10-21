// Запускать: node tests/full-flow.node.test.js
// Требуется Node.js >=18

import fetch from 'node-fetch';
import fs from 'fs/promises';

const API = 'http://localhost:5000/api';
let adminToken, userToken, userId, postId, commentId, categoryId, favoriteId;

function logPhase(phase) {
  console.log(`\n=== Фаза ${phase} ===`);
}

async function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function run() {
  // 1. Авторизация
  logPhase('1: Авторизация');
  // Тест регистрации первого пользователя (автор поста)
  const uniqueSuffix = Date.now();
  const regData = {
    username: `testuser_${uniqueSuffix}`,
    password: 'testpass1',
    email: `test${uniqueSuffix}@user.com`,
    fullName: 'Test User'
  };
  let res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(regData)
  });
  const regResJson = await res.json();
  if (res.status !== 201) {
    console.error('❌ Ошибка регистрации:', regResJson);
    throw new Error('Регистрация пользователя не удалась');
  }
  console.log(`✅ Пользователь зарегистрирован: username=${regData.username}, email=${regData.email}`);

  // Логин по этим же данным
  res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernameOrEmail: regData.username, password: regData.password })
  });
  assert(res.status === 200, 'Логин пользователя не удался');
  const loginResJson = await res.json();
  userToken = loginResJson.accessToken;
  console.log(`✅ Пользователь успешно вошёл: username=${regData.username}, token=${userToken ? userToken.slice(0, 12) + '...' : 'нет токена'}`);

  // Регистрация второго пользователя (будет лайкать пост)
  const secondSuffix = Date.now() + 1;
  const secondUserData = {
    username: `testuser2_${secondSuffix}`,
    password: 'testpass2',
    email: `test2_${secondSuffix}@user.com`,
    fullName: 'Second User'
  };
  res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(secondUserData)
  });
  const regResJson2 = await res.json();
  if (res.status !== 201) {
    console.error('❌ Ошибка регистрации второго пользователя:', regResJson2);
    throw new Error('Регистрация второго пользователя не удалась');
  }
  console.log(`✅ Второй пользователь зарегистрирован: username=${secondUserData.username}, email=${secondUserData.email}`);

  // Логин второго пользователя
  res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernameOrEmail: secondUserData.username, password: secondUserData.password })
  });
  assert(res.status === 200, 'Логин второго пользователя не удался');
  const loginResJson2 = await res.json();
  const secondUserToken = loginResJson2.accessToken;
  console.log(`✅ Второй пользователь успешно вошёл: username=${secondUserData.username}, token=${secondUserToken ? secondUserToken.slice(0, 12) + '...' : 'нет токена'}`);

  // Регистрация нового админа
  const adminSuffix = Date.now();
  const adminRegData = {
    username: `admin_${adminSuffix}`,
    password: 'adminpass1',
    email: `admin${adminSuffix}@forum.local`,
    fullName: 'Test Admin',
    role: 'admin'
  };
  res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(adminRegData)
  });
  const adminRegResJson = await res.json();
  if (res.status !== 201) {
    console.error('❌ Ошибка регистрации админа:', adminRegResJson);
    throw new Error('Регистрация админа не удалась');
  }
  console.log(`✅ Админ зарегистрирован: username=${adminRegData.username}, email=${adminRegData.email}`);

  // Логин по этим же данным
  res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernameOrEmail: adminRegData.username, password: adminRegData.password })
  });
  assert(res.status === 200, 'Логин админа не удался');
  const adminLoginJson = await res.json();
  adminToken = adminLoginJson.accessToken;
  console.log(`✅ Админ успешно вошёл: username=${adminRegData.username}, token=${adminToken ? adminToken.slice(0, 12) + '...' : 'нет токена'}`);

  // 2. Пользователи
  logPhase('2: Пользователи');
  res = await fetch(`${API}/users/me`, {
    headers: { Authorization: `Bearer ${userToken}` }
  });
  assert(res.status === 200, 'Профиль пользователя не получен');
  const profileJson = await res.json();
  console.log('DEBUG /users/me ответ:', JSON.stringify(profileJson, null, 2));
  userId = profileJson.data?.id || profileJson.data?.userId || profileJson.data?._id;
  console.log(`✅ Получен профиль пользователя: id=${userId}, username=${regData.username}`);

  // 3. Категории
  logPhase('3: Категории');
  const uniqueCategoryTitle = `Information Technology ${Date.now()}`;
  res = await fetch(`${API}/categories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ title: uniqueCategoryTitle, description: 'All about tech and IT' })
  });
  const catResJson = await res.json();
  console.log('DEBUG /categories ответ:', JSON.stringify(catResJson, null, 2));
  categoryId = catResJson.data?.id || catResJson.data?.categoryId || catResJson.data?._id;
  assert(res.status === 201 && categoryId, 'Категория не создана');
  console.log(`✅ Категория создана: id=${categoryId}, title=IT`);

  res = await fetch(`${API}/categories/${categoryId}`, {
    headers: { Authorization: `Bearer ${userToken}` }
  });
  assert(res.status === 200, 'Категория не получена');
  console.log(`✅ Категория получена: id=${categoryId}`);

  // 4. Посты
  logPhase('4: Посты');
  res = await fetch(`${API}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ title: 'Test Post', content: 'Hello world!', categories: [categoryId] })
  });
  assert(res.status === 201, 'Пост не создан');
  const postResJson = await res.json();
  postId = postResJson.data?.id;
  console.log(`✅ Пост создан: id=${postId}, title=Test Post`);

  res = await fetch(`${API}/posts/${postId}`, {
    headers: { Authorization: `Bearer ${userToken}` }
  });
  assert(res.status === 200, 'Пост получен');
  console.log(`✅ Пост получен: id=${postId}`);

  // 5. Комментарии
  logPhase('5: Комментарии');
  // Первый пользователь комментирует
  res = await fetch(`${API}/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ content: 'Nice post!' })
  });
  assert(res.status === 201, 'Комментарий не создан');
  const commentResJson = await res.json();
  commentId = commentResJson.data?.id;
  console.log(`✅ Комментарий создан: id=${commentId}, content=Nice post!`);

  res = await fetch(`${API}/comments/${commentId}`, {
    headers: { Authorization: `Bearer ${userToken}` }
  });
  assert(res.status === 200, 'Комментарий получен');
  console.log(`✅ Комментарий получен: id=${commentId}`);

  // Второй пользователь комментирует (5 раз)
  for (let i = 1; i <= 5; i++) {
    res = await fetch(`${API}/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secondUserToken}` },
      body: JSON.stringify({ content: `Second user comment #${i}` })
    });
    assert(res.status === 201, `Комментарий второго пользователя #${i} не создан`);
    const secondCommentResJson = await res.json();
    const secondCommentId = secondCommentResJson.data?.id;
    console.log(`✅ Второй пользователь создал комментарий: id=${secondCommentId}, content=Second user comment #${i}`);
  }

  // 6. Лайки
  logPhase('6: Лайки');
  res = await fetch(`${API}/posts/${postId}/like`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secondUserToken}` },
    body: JSON.stringify({ type: 'like' })
  });
  const likeResJson = await res.json();
  console.log('DEBUG /posts/{postId}/like ответ:', JSON.stringify(likeResJson, null, 2));
  assert(res.status === 200 && likeResJson.success !== false, 'Лайк поста не сработал');
  console.log(`✅ Лайк на пост успешно поставлен: postId=${postId}`);

  res = await fetch(`${API}/comments/${commentId}/like`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secondUserToken}` },
    body: JSON.stringify({ type: 'dislike' })
  });
  assert(res.status === 200, 'Дизлайк комментария не сработал');
  console.log(`✅ Дизлайк на комментарий успешно поставлен: commentId=${commentId}`);

  // 7. Избранное
  logPhase('7: Избранное');
  res = await fetch(`${API}/posts/${postId}/favorite`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secondUserToken}` }
  });
  const favResJson = await res.json();
  console.log('DEBUG /posts/{postId}/favorite ответ:', JSON.stringify(favResJson, null, 2));
  favoriteId = favResJson.data?.id || favResJson.data?.favoriteId || favResJson.data?._id;
  assert(res.status === 200 && favResJson.success !== false, 'Пост не добавлен в избранное');
  console.log(`✅ Пост добавлен в избранное: favoriteId=${favoriteId}, postId=${postId}`);

  res = await fetch(`${API}/users/me/favorites`, {
    headers: { Authorization: `Bearer ${secondUserToken}` }
  });
  assert(res.status === 200, 'Избранное не получено');
  console.log(`✅ Избранное получено для второго пользователя`);

  // 8. Архитектура, тестовые данные
  logPhase('8: Архитектура и тестовые данные');
  res = await fetch(`${API}/users`, { headers: { Authorization: `Bearer ${adminToken}` } });
  const usersJson = await res.json();
  assert(usersJson.data.length >= 5, 'Мало пользователей');
  console.log(`✅ Пользователей в системе: ${usersJson.data.length}`);

  res = await fetch(`${API}/posts`, { headers: { Authorization: `Bearer ${secondUserToken}` } });
  const postsJson = await res.json();
  console.log('DEBUG /posts ответ:', JSON.stringify(postsJson, null, 2));
  assert(Array.isArray(postsJson.data?.posts) && postsJson.data.posts.length >= 5, 'Мало постов');
  console.log(`✅ Постов в системе: ${Array.isArray(postsJson.data?.posts) ? postsJson.data.posts.length : 'undefined'}`);

  res = await fetch(`${API}/categories`, { headers: { Authorization: `Bearer ${secondUserToken}` } });
  const catsJson = await res.json();
  console.log('DEBUG /categories ответ:', JSON.stringify(catsJson, null, 2));
  assert(Array.isArray(catsJson.data?.categories) && catsJson.data.categories.length >= 5, 'Мало категорий');
  console.log(`✅ Категорий в системе: ${Array.isArray(catsJson.data?.categories) ? catsJson.data.categories.length : 'undefined'}`);

  // Получить второй userId
  res = await fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${secondUserToken}` } });
  const secondProfileJson = await res.json();
  const secondUserId = secondProfileJson.data?.id || secondProfileJson.data?.userId || secondProfileJson.data?._id;
  // Получить комментарии второго пользователя
  res = await fetch(`${API}/users/${secondUserId}/comments`, { headers: { Authorization: `Bearer ${secondUserToken}` } });
  const commentsJson = await res.json();
  console.log('DEBUG /users/:id/comments ответ:', JSON.stringify(commentsJson, null, 2));
  assert(Array.isArray(commentsJson.data?.comments) && commentsJson.data.comments.length >= 5, 'Мало комментариев');
  console.log(`✅ Комментариев в системе: ${Array.isArray(commentsJson.data?.comments) ? commentsJson.data.comments.length : 'undefined'}`);

  res = await fetch(`${API}/health`);
  assert([200, 204].includes(res.status), 'Endpoint /api/health не работает');
  console.log(`✅ Endpoint /api/health работает, статус: ${res.status}`);

  console.log('\n✅ Все 8 фаз успешно пройдены!');
}

run().catch(e => {
  console.error('❌ Ошибка:', e.message);
  process.exit(1);
});
