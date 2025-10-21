import db from "./database.js";
import { PasswordUtils, ValidationUtils } from "../utils/index.js";

// Простой seed с минимальными данными для тестирования
const seedSimpleData = async () => {
  try {
    console.log("🌱 Starting simple seed...");

    // Подключаемся к БД
    await db.connect();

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
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        title: "Best practices for React in 2025",
        content: "What are your favorite React patterns and best practices? Share your experience!",
        status: "active",
        categoryIds: [categories[1].id], // Technology
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        title: "Forum Rules and Guidelines",
        content: "Please read and follow our community guidelines. Be respectful and helpful!",
        status: "active",
        categoryIds: [categories[0].id], // General
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        title: "Node.js vs Python for backend",
        content: "Which one should I choose for my next project? What are the pros and cons?",
        status: "active",
        categoryIds: [categories[1].id, categories[2].id], // Technology, Help
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        title: "Database design tips",
        content: "Looking for advice on designing a scalable database schema. Any recommendations?",
        status: "active",
        categoryIds: [categories[1].id], // Technology
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        title: "Debugging tricks and tools",
        content: "What are your favorite debugging tools and techniques? Let's share knowledge!",
        status: "active",
        categoryIds: [categories[1].id, categories[2].id], // Technology, Help
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        title: "Career advice for junior developers",
        content: "Just started my career as a developer. Any advice from experienced folks?",
        status: "active",
        categoryIds: [categories[0].id, categories[2].id], // General, Help
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        title: "Weekly coding challenge",
        content: "This week's challenge: implement a binary search tree. Show us your solutions!",
        status: "active",
        categoryIds: [categories[1].id], // Technology
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        title: "Git best practices and workflow",
        content: "What's your team's Git workflow? Feature branches, trunk-based development, or something else?",
        status: "active",
        categoryIds: [categories[1].id], // Technology
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        title: "Learning resources for beginners",
        content: "Compiled a list of free resources for people starting their coding journey. Feel free to add more!",
        status: "active",
        categoryIds: [categories[2].id], // Help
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
      console.log(`  ✅ "${post.title}" by ${users.find(u => u.id === post.authorId).username}`);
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
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        postId: posts[3].id,
        content: "Great topic! Custom hooks and composition are game-changers.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        postId: posts[5].id,
        content: "I'd go with Node.js if you're already familiar with JavaScript!",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        postId: posts[6].id,
        content: "Normalization is key! Also consider using indexes wisely.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        postId: posts[7].id,
        content: "Chrome DevTools and VS Code debugger are my go-to tools.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[1].id, // testuser
        postId: posts[8].id,
        content: "Build projects! That's the best way to learn and grow.",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[2].id, // john
        postId: posts[10].id,
        content: "Git flow works great for our team. Clear and organized!",
      },
      {
        id: ValidationUtils.generateId(),
        authorId: users[0].id, // admin
        postId: posts[11].id,
        content: "Don't forget about The Odin Project - excellent free curriculum!",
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
      // Post 1: 2 likes
      { userId: users[2].id, entityId: posts[0].id, type: "like" },
      { userId: users[0].id, entityId: posts[0].id, type: "like" },
      
      // Post 2: 3 likes  
      { userId: users[0].id, entityId: posts[1].id, type: "like" },
      { userId: users[1].id, entityId: posts[1].id, type: "like" },
      { userId: users[2].id, entityId: posts[1].id, type: "like" },
      
      // Post 3: 1 like, 1 dislike
      { userId: users[2].id, entityId: posts[2].id, type: "like" },
      { userId: users[0].id, entityId: posts[2].id, type: "dislike" },
      
      // Post 4: 2 likes
      { userId: users[0].id, entityId: posts[3].id, type: "like" },
      { userId: users[1].id, entityId: posts[3].id, type: "like" },
      
      // Post 5: 1 like
      { userId: users[1].id, entityId: posts[4].id, type: "like" },
      
      // Post 6: 3 likes
      { userId: users[0].id, entityId: posts[5].id, type: "like" },
      { userId: users[2].id, entityId: posts[5].id, type: "like" },
      { userId: users[1].id, entityId: posts[5].id, type: "like" },
      
      // Post 7: 2 likes
      { userId: users[0].id, entityId: posts[6].id, type: "like" },
      { userId: users[1].id, entityId: posts[6].id, type: "like" },
      
      // Post 8: 1 like
      { userId: users[2].id, entityId: posts[7].id, type: "like" },
      
      // Post 9: 2 likes, 1 dislike
      { userId: users[0].id, entityId: posts[8].id, type: "like" },
      { userId: users[1].id, entityId: posts[8].id, type: "like" },
      { userId: users[2].id, entityId: posts[8].id, type: "dislike" },
      
      // Post 10: 3 likes
      { userId: users[1].id, entityId: posts[9].id, type: "like" },
      { userId: users[2].id, entityId: posts[9].id, type: "like" },
      { userId: users[0].id, entityId: posts[9].id, type: "like" },
      
      // Post 11: 2 likes
      { userId: users[0].id, entityId: posts[10].id, type: "like" },
      { userId: users[2].id, entityId: posts[10].id, type: "like" },
      
      // Post 12: 3 likes, 1 dislike
      { userId: users[0].id, entityId: posts[11].id, type: "like" },
      { userId: users[1].id, entityId: posts[11].id, type: "like" },
      { userId: users[2].id, entityId: posts[11].id, type: "like" },
    ];

    for (const like of postLikes) {
      await db.query(
        `INSERT INTO likes (id, authorId, entityId, entityType, type, createdAt)
         VALUES (?, ?, ?, 'post', ?, NOW())`,
        [ValidationUtils.generateId(), like.userId, like.entityId, like.type]
      );
    }
    console.log(`  ✅ Created ${postLikes.length} post likes`);

    // 6. Создаем лайки для комментариев
    console.log("\n👍 Creating likes for comments...");
    const commentLikes = [
      { userId: users[1].id, entityId: comments[0].id, type: "like" }, // testuser likes john's comment
      { userId: users[0].id, entityId: comments[2].id, type: "like" }, // admin likes testuser's comment
      { userId: users[2].id, entityId: comments[3].id, type: "like" }, // john likes admin's comment
    ];

    for (const like of commentLikes) {
      await db.query(
        `INSERT INTO likes (id, authorId, entityId, entityType, type, createdAt)
         VALUES (?, ?, ?, 'comment', ?, NOW())`,
        [ValidationUtils.generateId(), like.userId, like.entityId, like.type]
      );
    }
    console.log(`  ✅ Created ${commentLikes.length} comment likes`);

    // 7. Создаем избранные посты
    console.log("\n⭐ Creating favorites...");
    console.log("  ⏭️  Skipped - favorites will be created manually");

    console.log("\n🎉 Simple test data created!");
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
    console.log(`  0 favorites (create manually)`);
    
    // Закрываем соединение
    await db.close();
  } catch (error) {
    console.error("❌ Error seeding data:", error.message);
    console.error(error);
    await db.close();
    throw error;
  }
};

// Запуск если файл вызван напрямую
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const isMainModule = process.argv[1] === __filename;

if (isMainModule) {
  seedSimpleData()
    .then(() => {
      console.log("✅ Seeding completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Seeding failed:", error);
      process.exit(1);
    });
}

export default seedSimpleData;
