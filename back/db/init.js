import db from "./database.js";
import createTables from "./schema.js";

const initDatabase = async () => {
  try {
    console.log("🚀 Initializing database...");
    console.log(
      `📊 Database config: ${process.env.DB_USER}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`
    );

    // 1. Создаем базу данных
    console.log("1️⃣ Creating database...");
    await db.createDatabase();

    // 2. Подключаемся к базе
    console.log("2️⃣ Connecting to database...");
    await db.connect();

    // 3. Создаем таблицы
    console.log("3️⃣ Creating tables...");
    await createTables();

    console.log("✅ Database initialization completed!");
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message);
    console.error("Stack:", error.stack);
    process.exit(1);
  } finally {
    await db.close();
  }
};

// Запускаем инициализацию если файл вызван напрямую
if (import.meta.url === `file://${process.argv[1]}`) {
  initDatabase();
}

export default initDatabase;
