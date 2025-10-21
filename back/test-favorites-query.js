import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'forum_user',
  password: 'forum_password_2024',
  database: 'forum_local'
});

console.log('✅ Connected to database');

// Простой запрос: все избранные
const [allFavorites] = await connection.query(
  'SELECT * FROM favorites WHERE userId = ?',
  ['cd3af541-5301-4c45-805b-024a9f4bdbca']
);

console.log('\n📊 All favorites in DB:');
console.log('Count:', allFavorites.length);
console.log('Data:', allFavorites);

// Запрос с JOIN как в коде
const [joinedFavorites] = await connection.query(`
  SELECT
    f.id as favoriteId,
    f.createdAt as addedAt,
    p.id as postId,
    p.title,
    p.content
  FROM favorites f
  INNER JOIN posts p ON f.postId = p.id
  INNER JOIN users u ON p.authorId = u.id
  WHERE f.userId = ?
  ORDER BY f.createdAt DESC
  LIMIT 10 OFFSET 0
`, ['cd3af541-5301-4c45-805b-024a9f4bdbca']);

console.log('\n📊 Favorites with JOIN:');
console.log('Count:', joinedFavorites.length);
console.log('Is Array:', Array.isArray(joinedFavorites));
console.log('Data:', joinedFavorites);

await connection.end();
