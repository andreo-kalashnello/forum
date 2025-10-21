import db from "../database.js";

const addParentIdToComments = async () => {
  try {
    console.log("🔄 Adding parentId column to comments table...");

    // Добавляем колонку parentId
    await db.query(`
      ALTER TABLE comments 
      ADD COLUMN parentId VARCHAR(36) NULL AFTER postId,
      ADD FOREIGN KEY (parentId) REFERENCES comments(id) ON DELETE CASCADE,
      ADD INDEX idx_parent (parentId)
    `);

    console.log("✅ Successfully added parentId column to comments table");
  } catch (error) {
    if (error.message.includes("Duplicate column name")) {
      console.log("⚠️ Column parentId already exists in comments table");
    } else {
      console.error("❌ Error adding parentId to comments:", error.message);
      throw error;
    }
  }
};

// Запускаем миграцию если файл запущен напрямую
if (import.meta.url === `file://${process.argv[1]}`) {
  addParentIdToComments()
    .then(() => {
      console.log("✅ Migration completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Migration failed:", error);
      process.exit(1);
    });
}

export default addParentIdToComments;
