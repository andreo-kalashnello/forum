import db from "./database.js";

const clearPosts = async () => {
  try {
    console.log("🗑️  Clearing posts and related data...");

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
    
    await db.query("SET FOREIGN_KEY_CHECKS = 1");

    console.log("\n🎉 Posts and categories cleared successfully!");
    console.log("ℹ️  Users remain intact");
    
    await db.close();
  } catch (error) {
    console.error("❌ Error clearing posts:", error.message);
    await db.close();
    throw error;
  } finally {
    process.exit(0);
  }
};

clearPosts();
