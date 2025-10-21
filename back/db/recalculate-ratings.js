import db from './database.js';

async function recalculateAllRatings() {
  try {
    console.log('🔄 Starting rating recalculation for all users...');
    
    await db.connect();
    
    // Получаем всех пользователей
    const users = await db.query('SELECT id, username FROM users');
    console.log(`👥 Found ${users.length} users`);

    // Пересчитываем рейтинг для каждого пользователя
    const updateQuery = `
      UPDATE users 
      SET rating = GREATEST(0, ROUND(
        COALESCE((SELECT COUNT(*) FROM likes l 
         INNER JOIN posts p ON l.entityId = p.id 
         WHERE p.authorId = ? AND l.entityType = 'post' AND l.type = 'like'), 0) * 2 +
        COALESCE((SELECT COUNT(*) FROM likes l 
         INNER JOIN comments c ON l.entityId = c.id 
         WHERE c.authorId = ? AND l.entityType = 'comment' AND l.type = 'like'), 0) -
        COALESCE((SELECT COUNT(*) FROM likes l 
         INNER JOIN posts p ON l.entityId = p.id 
         WHERE p.authorId = ? AND l.entityType = 'post' AND l.type = 'dislike'), 0) -
        COALESCE((SELECT COUNT(*) FROM likes l 
         INNER JOIN comments c ON l.entityId = c.id 
         WHERE c.authorId = ? AND l.entityType = 'comment' AND l.type = 'dislike'), 0) * 0.5
      ))
      WHERE id = ?
    `;

    for (const user of users) {
      await db.query(updateQuery, [user.id, user.id, user.id, user.id, user.id]);
      
      // Получаем новый рейтинг
      const [updatedUser] = await db.query('SELECT rating FROM users WHERE id = ?', [user.id]);
      console.log(`✅ ${user.username}: rating = ${updatedUser.rating}`);
    }

    console.log('🎉 Rating recalculation complete!');
    await db.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error recalculating ratings:', error);
    await db.disconnect();
    process.exit(1);
  }
}

recalculateAllRatings();
