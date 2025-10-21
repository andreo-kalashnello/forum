import db from "./database.js";

console.log("🔧 Testing database connection...");

try {
  await db.connect();
  console.log("✅ Connection successful!");
  
  const result = await db.query("SELECT 1 + 1 AS result");
  console.log("✅ Query successful:", result);
  
  await db.close();
  console.log("✅ Connection closed!");
  process.exit(0);
} catch (error) {
  console.error("❌ Error:", error.message);
  console.error(error);
  process.exit(1);
}
