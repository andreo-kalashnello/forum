import db from "./database.js";

const check = async () => {
  try {
    await db.connect();
    
    const [count] = await db.query(
      'SELECT COUNT(*) as total FROM favorites f JOIN users u ON f.userId = u.id WHERE u.username = ?',
      ['testuser']
    );
    console.log('Count result:', count);
    console.log('testuser favorites in DB:', count?.total || (Array.isArray(count) ? count[0]?.total : 'unknown'));
    
    const [favs] = await db.query(
      `SELECT f.id as favoriteId, f.userId, f.postId, p.title, f.createdAt 
       FROM favorites f 
       JOIN posts p ON f.postId = p.id 
       JOIN users u ON f.userId = u.id 
       WHERE u.username = ? 
       ORDER BY f.createdAt`,
      ['testuser']
    );
    
    console.log('\nAll testuser favorites:');
    favs.forEach((f, i) => {
      console.log(`  ${i+1}. ${f.title} (postId: ${f.postId})`);
    });
    
    await db.close();
  } catch (error) {
    console.error('Error:', error);
    await db.close();
  }
};

check();
