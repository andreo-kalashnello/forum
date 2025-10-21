import db from "./database.js";

const createTables = async () => {
  try {
    console.log("🗃️ Creating database tables...");

    // 1. Таблица пользователей
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        username VARCHAR(30) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        fullName VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        avatarUrl VARCHAR(500) NULL,
        rating INT DEFAULT 0,
        role ENUM('user', 'admin') DEFAULT 'user',
        isBlocked BOOLEAN DEFAULT false,
        emailVerified BOOLEAN DEFAULT false,
        resetPasswordToken VARCHAR(255) NULL,
        resetPasswordExpires DATETIME NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        INDEX idx_username (username),
        INDEX idx_email (email),
        INDEX idx_role (role),
        INDEX idx_rating (rating)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 2. Таблица категорий
    await db.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id VARCHAR(36) PRIMARY KEY,
        title VARCHAR(100) UNIQUE NOT NULL,
        description TEXT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        INDEX idx_title (title)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 3. Таблица постов
    await db.query(`
      CREATE TABLE IF NOT EXISTS posts (
        id VARCHAR(36) PRIMARY KEY,
        authorId VARCHAR(36) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        images JSON NULL,
        status ENUM('active', 'inactive', 'blocked') DEFAULT 'active',
        likesCount INT DEFAULT 0,
        commentsCount INT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_author (authorId),
        INDEX idx_status (status),
        INDEX idx_created (createdAt),
        INDEX idx_likes (likesCount),
        FULLTEXT idx_search (title, content)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 4. Связь постов и категорий (many-to-many)
    await db.query(`
      CREATE TABLE IF NOT EXISTS post_categories (
        postId VARCHAR(36) NOT NULL,
        categoryId VARCHAR(36) NOT NULL,
        
        PRIMARY KEY (postId, categoryId),
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 5. Таблица комментариев
    await db.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id VARCHAR(36) PRIMARY KEY,
        authorId VARCHAR(36) NOT NULL,
        postId VARCHAR(36) NOT NULL,
        parentId VARCHAR(36) NULL,
        content TEXT NOT NULL,
        status ENUM('active', 'blocked') DEFAULT 'active',
        likesCount INT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (parentId) REFERENCES comments(id) ON DELETE CASCADE,
        INDEX idx_author (authorId),
        INDEX idx_post (postId),
        INDEX idx_parent (parentId),
        INDEX idx_status (status),
        INDEX idx_created (createdAt)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 6. Таблица лайков
    await db.query(`
      CREATE TABLE IF NOT EXISTS likes (
        id VARCHAR(36) PRIMARY KEY,
        authorId VARCHAR(36) NOT NULL,
        entityId VARCHAR(36) NOT NULL,
        entityType ENUM('post', 'comment') NOT NULL,
        type ENUM('like', 'dislike') NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_like (authorId, entityId, entityType),
        INDEX idx_entity (entityId, entityType),
        INDEX idx_author (authorId),
        INDEX idx_type (type)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 7. Таблица сессий (для refresh токенов)
    await db.query(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id VARCHAR(36) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        refreshToken VARCHAR(500) NOT NULL,
        userAgent VARCHAR(500) NULL,
        ipAddress VARCHAR(45) NULL,
        expiresAt DATETIME NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user (userId),
        INDEX idx_token (refreshToken(255)),
        INDEX idx_expires (expiresAt)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    // 8. Таблица избранного (favorites)
    console.log("📂 Creating favorites table...");
    await db.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id VARCHAR(36) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        postId VARCHAR(36) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
        
        UNIQUE KEY unique_user_post (userId, postId),
        INDEX idx_user (userId),
        INDEX idx_post (postId),
        INDEX idx_created (createdAt)
      ) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);

    console.log("✅ All tables created successfully!");
  } catch (error) {
    console.error("❌ Error creating tables:", error.message);
    throw error;
  }
};

export default createTables;
