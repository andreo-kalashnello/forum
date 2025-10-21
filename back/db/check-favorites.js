import db from "./database.js";

const checkFavorites = async () => {
  try {
    await db.connect();
    
    console.log('📊 Checking favorites in database...\n');
    
    const [rows] = await db.query(`
      SELECT 
        f.id as favoriteId,
        f.userId,
        u.username,
        f.postId,
        p.title as postTitle,
        f.createdAt
      FROM favorites f
      JOIN users u ON f.userId = u.id
      JOIN posts p ON f.postId = p.id
      ORDER BY u.username, f.createdAt
    `);
    
    const result = Array.isArray(rows) ? rows : (rows ? [rows] : []);
    console.log(`Total favorites: ${result.length}\n`);
    
    // Group by user
    const byUser = {};
    for (const fav of result) {
      if (!byUser[fav.username]) {
        byUser[fav.username] = [];
      }
      byUser[fav.username].push(fav);
    }
    
    for (const [username, favs] of Object.entries(byUser)) {
      console.log(`\n${username} (${favs.length} favorites):`);
      for (const fav of favs) {
        console.log(`  - ${fav.postTitle} (postId: ${fav.postId})`);
      }
    }
    
    await db.close();
  } catch (error) {
    console.error('❌ Error:', error);
    await db.close();
    process.exit(1);
  }
};

checkFavorites();
