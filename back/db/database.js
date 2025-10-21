import mysql from "mysql2/promise";
import { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } from "../config.js";

class Database {
  constructor() {
    this.connection = null;
  }

  async connect() {
    try {
      this.connection = await mysql.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        database: DB_NAME,
        charset: "utf8mb4",
      });
      console.log("✅ Connected to MySQL database");
      return this.connection;
    } catch (error) {
      console.error("❌ Database connection failed:", error.message);
      throw error;
    }
  }

  async createDatabase() {
    try {
      // Подключаемся без указания базы данных
      const tempConnection = await mysql.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        charset: "utf8mb4",
      });

      // Создаем базу данных если её нет
      await tempConnection.execute(
        `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      console.log(`✅ Database '${DB_NAME}' created or already exists`);

      await tempConnection.end();
    } catch (error) {
      console.error("❌ Database creation failed:", error.message);
      throw error;
    }
  }

  async query(sql, params = []) {
    try {
      if (!this.connection) {
        await this.connect();
      }
      const [rows] = await this.connection.execute(sql, params);
      return rows;
    } catch (error) {
      console.error("❌ Query failed:", error.message);
      console.error("SQL:", sql);
      console.error("Params:", params);
      throw error;
    }
  }

  async close() {
    if (this.connection) {
      await this.connection.end();
      console.log("✅ Database connection closed");
    }
  }
}

// Создаем глобальный экземпляр
const db = new Database();

export default db;
