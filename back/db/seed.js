import db from "./database.js";
import { PasswordUtils, ValidationUtils } from "../utils/index.js";

// Функция для сидирования тестовых лайков
const seedTestLikes = async () => {
  try {
    console.log("👍 Seeding test likes...");

    // Проверяем, есть ли уже лайки
    const [existingLikes] = await db.query(
      "SELECT COUNT(*) as count FROM likes"
    );
    if (existingLikes[0].count > 0) {
      console.log("⚠️ Likes already exist, skipping seed");
      return;
    }

    // Получаем пользователей и посты/комментарии для лайков
    const [users] = await db.query(
      'SELECT id, username FROM users WHERE role = "user"'
    );
    const [posts] = await db.query(
      "SELECT id, title, authorId FROM posts LIMIT 10"
    );
    const [comments] = await db.query(
      "SELECT id, content, authorId, postId FROM comments LIMIT 15"
    );

    if (users.length === 0 || posts.length === 0) {
      console.log("⚠️ No users or posts found, skipping likes seed");
      return;
    }

    console.log(
      `📊 Found ${users.length} users, ${posts.length} posts, ${comments.length} comments`
    );

    const testLikes = [];

    // Генерируем лайки для постов (70% лайков, 30% дизлайков)
    for (const post of posts) {
      const likeCount = Math.floor(Math.random() * users.length * 0.6) + 1; // 10-60% пользователей лайкают
      const selectedUsers = users
        .sort(() => 0.5 - Math.random())
        .slice(0, likeCount);

      for (const user of selectedUsers) {
        // Автор не может лайкать свой пост
        if (user.id === post.authorId) continue;

        const type = Math.random() < 0.7 ? "like" : "dislike";
        testLikes.push({
          id: ValidationUtils.generateId(),
          userId: user.id,
          entityType: "post",
          entityId: post.id,
          type: type,
          createdAt: new Date(
            Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
          ), // последние 7 дней
        });
      }
    }

    // Генерируем лайки для комментариев (меньше чем для постов)
    for (const comment of comments) {
      const likeCount = Math.floor(Math.random() * users.length * 0.4) + 1; // 10-40% пользователей лайкают
      const selectedUsers = users
        .sort(() => 0.5 - Math.random())
        .slice(0, likeCount);

      for (const user of selectedUsers) {
        // Автор не может лайкать свой комментарий
        if (user.id === comment.authorId) continue;

        const type = Math.random() < 0.65 ? "like" : "dislike";
        testLikes.push({
          id: ValidationUtils.generateId(),
          userId: user.id,
          entityType: "comment",
          entityId: comment.id,
          type: type,
          createdAt: new Date(
            Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
          ),
        });
      }
    }

    console.log(`🔥 Creating ${testLikes.length} test likes...`);

    // Вставляем лайки
    for (const like of testLikes) {
      const query = `
        INSERT INTO likes (id, userId, entityType, entityId, type, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      await db.query(query, [
        like.id,
        like.userId,
        like.entityType,
        like.entityId,
        like.type,
        like.createdAt,
        like.createdAt,
      ]);
    }

    // Обновляем счетчики для постов
    console.log("🔄 Updating post counters...");
    for (const post of posts) {
      const updateQuery = `
        UPDATE posts 
        SET 
          likesCount = (
            SELECT COUNT(*) FROM likes 
            WHERE entityType = 'post' AND entityId = ? AND type = 'like'
          ),
          dislikesCount = (
            SELECT COUNT(*) FROM likes 
            WHERE entityType = 'post' AND entityId = ? AND type = 'dislike'
          ),
          rating = (
            SELECT COALESCE(SUM(
              CASE 
                WHEN type = 'like' THEN 1
                WHEN type = 'dislike' THEN -1
                ELSE 0
              END
            ), 0)
            FROM likes 
            WHERE entityType = 'post' AND entityId = ?
          )
        WHERE id = ?
      `;
      await db.query(updateQuery, [post.id, post.id, post.id, post.id]);
    }

    // Обновляем счетчики для комментариев
    console.log("🔄 Updating comment counters...");
    for (const comment of comments) {
      const updateQuery = `
        UPDATE comments 
        SET 
          likesCount = (
            SELECT COUNT(*) FROM likes 
            WHERE entityType = 'comment' AND entityId = ? AND type = 'like'
          ),
          dislikesCount = (
            SELECT COUNT(*) FROM likes 
            WHERE entityType = 'comment' AND entityId = ? AND type = 'dislike'
          ),
          rating = (
            SELECT COALESCE(SUM(
              CASE 
                WHEN type = 'like' THEN 1
                WHEN type = 'dislike' THEN -1
                ELSE 0
              END
            ), 0)
            FROM likes 
            WHERE entityType = 'comment' AND entityId = ?
          )
        WHERE id = ?
      `;
      await db.query(updateQuery, [
        comment.id,
        comment.id,
        comment.id,
        comment.id,
      ]);
    }

    // Обновляем рейтинг пользователей
    console.log("🔄 Updating user ratings...");
    for (const user of users) {
      const ratingQuery = `
        UPDATE users 
        SET rating = (
          SELECT COALESCE(SUM(
            CASE 
              WHEN l.type = 'like' THEN 1
              WHEN l.type = 'dislike' THEN -1
              ELSE 0
            END
          ), 0)
          FROM likes l
          WHERE (
            (l.entityType = 'post' AND l.entityId IN (
              SELECT id FROM posts WHERE authorId = ?
            )) OR
            (l.entityType = 'comment' AND l.entityId IN (
              SELECT id FROM comments WHERE authorId = ?
            ))
          )
        )
        WHERE id = ?
      `;
      await db.query(ratingQuery, [user.id, user.id, user.id]);
    }

    console.log("✅ Likes seeding completed!");
  } catch (error) {
    console.error("❌ Failed to seed test likes:", error);
    throw error;
  }
};

// Функция для сидирования тестовых избранных постов
const seedTestFavorites = async () => {
  try {
    console.log("⭐ Seeding test favorites...");

    // Проверяем, есть ли уже избранные
    const [existingFavorites] = await db.query(
      "SELECT COUNT(*) as count FROM favorites"
    );
    if (existingFavorites[0].count > 0) {
      console.log("⚠️ Favorites already exist, skipping seed");
      return;
    }

    // Получаем пользователей и активные посты
    const [users] = await db.query(
      'SELECT id, username FROM users WHERE role = "user"'
    );
    const [posts] = await db.query(
      'SELECT id, title, authorId FROM posts WHERE status = "active" LIMIT 15'
    );

    if (users.length === 0 || posts.length === 0) {
      console.log("⚠️ No users or posts found, skipping favorites seed");
      return;
    }

    console.log(
      `📊 Found ${users.length} users, ${posts.length} posts for favorites`
    );

    const testFavorites = [];

    // Генерируем избранные посты (каждый пользователь добавляет 30-70% постов в избранное)
    for (const user of users) {
      const favoriteCount =
        Math.floor(Math.random() * posts.length * 0.4) +
        Math.floor(posts.length * 0.3); // 30-70%
      const selectedPosts = posts
        .filter((post) => post.authorId !== user.id) // Исключаем собственные посты
        .sort(() => 0.5 - Math.random())
        .slice(0, favoriteCount);

      for (const post of selectedPosts) {
        testFavorites.push({
          id: ValidationUtils.generateId(),
          userId: user.id,
          postId: post.id,
          createdAt: new Date(
            Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)
          ), // последние 30 дней
        });
      }
    }

    console.log(`⭐ Creating ${testFavorites.length} test favorites...`);

    // Вставляем избранные посты
    for (const favorite of testFavorites) {
      const query = `
        INSERT INTO favorites (id, userId, postId, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?)
      `;
      await db.query(query, [
        favorite.id,
        favorite.userId,
        favorite.postId,
        favorite.createdAt,
        favorite.createdAt,
      ]);
    }

    console.log("✅ Favorites seeding completed!");
  } catch (error) {
    console.error("❌ Failed to seed test favorites:", error);
    throw error;
  }
};

// Основная функция сидирования
const seedTestData = async () => {
  try {
    console.log("🌱 Starting fresh seed...");

    // Очистка всех таблиц
    console.log("🗑️  Clearing all tables...");
    await db.query("SET FOREIGN_KEY_CHECKS = 0");
    await db.query("TRUNCATE TABLE favorites");
    await db.query("TRUNCATE TABLE likes");
    await db.query("TRUNCATE TABLE comments");
    await db.query("TRUNCATE TABLE post_categories");
    await db.query("TRUNCATE TABLE posts");
    await db.query("TRUNCATE TABLE categories");
    await db.query("TRUNCATE TABLE user_sessions");
    await db.query("TRUNCATE TABLE users");
    await db.query("SET FOREIGN_KEY_CHECKS = 1");
    console.log("✅ All tables cleared!");

    // 1. Создаем пользователей
    console.log("\n👥 Creating users...");
    const users = [
      {
        id: ValidationUtils.generateId(),
        username: "admin",
        password: await PasswordUtils.hashPassword("admin123"),
        fullName: "Admin User",
        email: "admin@forum.local",
        role: "admin",
      },
      {
        id: ValidationUtils.generateId(),
        username: "testuser",
        password: await PasswordUtils.hashPassword("password123"),
        fullName: "Test User",
        email: "test@example.com",
        role: "user",
      },
      {
        id: ValidationUtils.generateId(),
        username: "john",
        password: await PasswordUtils.hashPassword("password123"),
        fullName: "John Doe",
        email: "john@example.com",
        role: "user",
      },
    ];

    for (const user of users) {
      await db.query(
        `INSERT INTO users (id, username, password, fullName, email, role, emailVerified, rating, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [user.id, user.username, user.password, user.fullName, user.email, user.role, true, 0]
      );
      console.log(`  ✅ ${user.username} (${user.role})`);
    }

    // 2. Создаем категории
    console.log("\n📂 Creating categories...");
    const categories = [
      {
        id: ValidationUtils.generateId(),
        title: "General",
        description: "General discussions",
      },
      {
        id: ValidationUtils.generateId(),
        title: "Technology",
        description: "Tech talks and news",
      },
      {
        id: ValidationUtils.generateId(),
        title: "Help",
        description: "Ask for help here",
      },
    ];

    for (const category of categories) {
      await db.query(
        `INSERT INTO categories (id, title, description, createdAt, updatedAt)
         VALUES (?, ?, ?, NOW(), NOW())`,
        [category.id, category.title, category.description]
      );
      console.log(`  ✅ ${category.title}`);
    }

    // 3. Создаем посты
    console.log("\n📝 Creating posts...");
    const posts = [
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        title: "Welcome to the Forum!",
        content: "This is the first test post. Feel free to comment and like!",
        status: "active",
        categoryIds: [categories[0].id], // General
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        title: "How to learn JavaScript?",
        content: "I'm new to programming. What's the best way to learn JavaScript in 2025?",
        status: "active",
        categoryIds: [categories[1].id, categories[2].id], // Technology, Help
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        title: "Forum Features Discussion",
        content: "Let's discuss what features we want to see in this forum!",
        status: "active",
        categoryIds: [categories[0].id], // General
      },
    ];

    for (const post of posts) {
      await db.query(
        `INSERT INTO posts (id, authorId, title, content, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [post.id, post.authorId, post.title, post.content, post.status]
      );

      // Связываем с категориями
      for (const categoryId of post.categoryIds) {
        await db.query(
          `INSERT INTO post_categories (postId, categoryId) VALUES (?, ?)`,
          [post.id, categoryId]
        );
      }
      console.log(`  ✅ "${post.title}"`);
    }

    // 4. Создаем комментарии
    console.log("\n💬 Creating comments...");
    const comments = [
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        postId: posts[0].id,
        content: "Thanks for creating this forum! Looking forward to discussions.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        postId: posts[0].id,
        content: "Welcome everyone! Don't hesitate to ask questions.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        postId: posts[1].id,
        content: "I recommend starting with freeCodeCamp and MDN documentation.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        postId: posts[1].id,
        content: "Also check out javascript.info - great resource for beginners!",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        postId: posts[2].id,
        content: "Dark mode would be nice!",
      },
    ];

    for (const comment of comments) {
      await db.query(
        `INSERT INTO comments (id, authorId, postId, content, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, 'active', NOW(), NOW())`,
        [comment.id, comment.authorId, comment.postId, comment.content]
      );
    }
    console.log(`  ✅ Created ${comments.length} comments`);

    // 5. Создаем лайки для постов
    console.log("\n👍 Creating likes for posts...");
    const postLikes = [
      { userId: users[2].id, entityId: posts[0].id, type: "like" }, // john likes post 1
      { userId: users[0].id, entityId: posts[0].id, type: "like" }, // admin likes post 1
      { userId: users[0].id, entityId: posts[1].id, type: "like" }, // admin likes post 2
      { userId: users[1].id, entityId: posts[1].id, type: "like" }, // testuser likes post 2
      { userId: users[2].id, entityId: posts[2].id, type: "like" }, // john likes post 3
    ];

    for (const like of postLikes) {
      await db.query(
        `INSERT INTO likes (id, userId, entityId, entityType, type, createdAt, updatedAt)
         VALUES (?, ?, ?, 'post', ?, NOW(), NOW())`,
        [ValidationUtils.generateId(), like.userId, like.entityId, like.type]
      );
    }
    console.log(`  ✅ Created ${postLikes.length} post likes`);

    // 6. Создаем лайки для комментариев
    console.log("\n👍 Creating likes for comments...");
    const commentLikes = [
      { userId: users[1].id, entityId: comments[0].id, type: "like" }, // testuser likes comment 1
      { userId: users[0].id, entityId: comments[2].id, type: "like" }, // admin likes comment 3
      { userId: users[2].id, entityId: comments[3].id, type: "like" }, // john likes comment 4
    ];

    for (const like of commentLikes) {
      await db.query(
        `INSERT INTO likes (id, userId, entityId, entityType, type, createdAt, updatedAt)
         VALUES (?, ?, ?, 'comment', ?, NOW(), NOW())`,
        [ValidationUtils.generateId(), like.userId, like.entityId, like.type]
      );
    }
    console.log(`  ✅ Created ${commentLikes.length} comment likes`);

    // 7. Создаем избранные посты
    console.log("\n⭐ Creating favorites...");
    const favorites = [
      { userId: users[2].id, postId: posts[0].id }, // john favorites post 1
      { userId: users[2].id, postId: posts[1].id }, // john favorites post 2
      { userId: users[1].id, postId: posts[1].id }, // testuser favorites post 2
    ];

    for (const fav of favorites) {
      await db.query(
        `INSERT INTO favorites (id, userId, postId, createdAt, updatedAt)
         VALUES (?, ?, ?, NOW(), NOW())`,
        [ValidationUtils.generateId(), fav.userId, fav.postId]
      );
    }
    console.log(`  ✅ Created ${favorites.length} favorites`);

    console.log("\n🎉 Fresh test data created!");
    console.log("\n📋 Login credentials:");
    console.log("  admin / admin123 (Admin)");
    console.log("  testuser / password123 (User)");
    console.log("  john / password123 (User)");
    console.log("\n📊 Summary:");
    console.log(`  ${users.length} users`);
    console.log(`  ${categories.length} categories`);
    console.log(`  ${posts.length} posts`);
    console.log(`  ${comments.length} comments`);
    console.log(`  ${postLikes.length} post likes`);
    console.log(`  ${commentLikes.length} comment likes`);
    console.log(`  ${favorites.length} favorites`);
  } catch (error) {
    console.error("❌ Error seeding data:", error.message);
    throw error;
  }
};

// Старый код для совместимости
const seedTestUsers = seedTestData;

// Запуск если файл вызван напрямую
if (import.meta.url === `file://${process.argv[1]}`) {
  seedTestUsers()
    .then(() => {
      console.log("✅ Seeding completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Seeding failed:", error);
      process.exit(1);
    });
}

export default seedTestUsers;
