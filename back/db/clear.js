import db from "./database.js";

// Скрипт для полной очистки БД
const clearDatabase = async () => {
  try {
    console.log("🗑️  Clearing database...");

    // Подключаемся к БД
    await db.connect();

    await db.query("SET FOREIGN_KEY_CHECKS = 0");
    
    await db.query("TRUNCATE TABLE favorites");
    console.log("  ✅ favorites cleared");
    
    await db.query("TRUNCATE TABLE likes");
    console.log("  ✅ likes cleared");
    
    await db.query("TRUNCATE TABLE comments");
    console.log("  ✅ comments cleared");
    
    await db.query("TRUNCATE TABLE post_categories");
    console.log("  ✅ post_categories cleared");
    
    await db.query("TRUNCATE TABLE posts");
    console.log("  ✅ posts cleared");
    
    await db.query("TRUNCATE TABLE categories");
    console.log("  ✅ categories cleared");
    
    await db.query("TRUNCATE TABLE user_sessions");
    console.log("  ✅ user_sessions cleared");
    
    await db.query("TRUNCATE TABLE users");
    console.log("  ✅ users cleared");
    
    await db.query("SET FOREIGN_KEY_CHECKS = 1");

    console.log("\n🎉 Database cleared successfully!");
    
    await db.close();
  } catch (error) {
    console.error("❌ Error clearing database:", error.message);
    await db.close();
    throw error;
  } finally {
    process.exit(0);
  }
};

clearDatabase();
