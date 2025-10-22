import db from "./database.js";
import { PasswordUtils, ValidationUtils } from "../utils/index.js";

const seedTestData = async () => {
  try {
    console.log("🌱 Starting fresh seed...");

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

    console.log("\n👥 Creating users...");
    const userTemplates = [
      {
        username: "admin",
        fullName: "Admin User",
        email: "admin@forum.local",
        role: "admin",
      },
      {
        username: "testuser",
        fullName: "Test User",
        email: "test@example.com",
        role: "user",
      },
      {
        username: "john",
        fullName: "John Doe",
        email: "john@example.com",
        role: "user",
      },
      {
        username: "sarah",
        fullName: "Sarah Miller",
        email: "sarah@example.com",
        role: "user",
      },
      {
        username: "mike",
        fullName: "Mike Wilson",
        email: "mike@example.com",
        role: "user",
      },
      {
        username: "emily",
        fullName: "Emily Brown",
        email: "emily@example.com",
        role: "user",
      },
      {
        username: "alex",
        fullName: "Alex Johnson",
        email: "alex@example.com",
        role: "user",
      },
      {
        username: "kate",
        fullName: "Kate Davis",
        email: "kate@example.com",
        role: "user",
      },
      {
        username: "tom",
        fullName: "Tom Anderson",
        email: "tom@example.com",
        role: "user",
      },
      {
        username: "lisa",
        fullName: "Lisa Taylor",
        email: "lisa@example.com",
        role: "user",
      },
    ];

    const users = [];
    for (const template of userTemplates) {
      const user = {
        id: ValidationUtils.generateId(),
        username: template.username,
        password: await PasswordUtils.hashPassword("password123"),
        fullName: template.fullName,
        email: template.email,
        role: template.role,
      };
      users.push(user);

      await db.query(
        `INSERT INTO users (id, username, password, fullName, email, role, emailVerified, rating, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          user.id,
          user.username,
          user.password,
          user.fullName,
          user.email,
          user.role,
          true,
          0,
        ]
      );
      console.log(`  ✅ ${user.username} (${user.role})`);
    }

    console.log("\n📂 Creating categories...");
    const categoryTemplates = [
      { title: "General", description: "General discussions about anything" },
      { title: "Technology", description: "Tech talks, news, and innovations" },
      {
        title: "Programming",
        description: "Coding, algorithms, and best practices",
      },
      { title: "Help & Support", description: "Ask for help and get answers" },
      { title: "Off-Topic", description: "Random conversations and fun stuff" },
    ];

    const categories = [];
    for (const template of categoryTemplates) {
      const category = {
        id: ValidationUtils.generateId(),
        title: template.title,
        description: template.description,
      };
      categories.push(category);

      await db.query(
        `INSERT INTO categories (id, title, description, createdAt, updatedAt)
         VALUES (?, ?, ?, NOW(), NOW())`,
        [category.id, category.title, category.description]
      );
      console.log(`  ✅ ${category.title}`);
    }

    console.log("\n📝 Creating posts...");
    const postTemplates = [
      {
        title: "Welcome to the Forum!",
        content:
          "<p>Hello everyone! 👋 This is the first post on our new forum. Feel free to explore, create posts, and engage with the community!</p><p>Don't forget to:</p><ul><li>Introduce yourself</li><li>Read the community guidelines</li><li>Ask questions if you need help</li></ul>",
        categoryIds: [0],
        authorIndex: 0,
      },
      {
        title: "How to learn JavaScript in 2025?",
        content:
          "<p>I'm completely new to programming and want to learn JavaScript. What's the best roadmap for beginners in 2025?</p><p>I've heard about:Which one should I start with? Also, should I learn HTML/CSS first?</p> 🤔",
        categoryIds: [2, 3],
        authorIndex: 2,
      },
      {
        title: "Best VS Code extensions for web development",
        content:
          "<p>Hey devs! What are your must-have VS Code extensions? Here's my current list:</p><ol><li>ESLint</li><li>Prettier</li><li>Live Server</li><li>GitLens</li><li>Auto Rename Tag</li></ol><p>What am I missing? Drop your recommendations below! 💻</p>",
        categoryIds: [1, 2],
        authorIndex: 3, 
      },
      {
        title: "React vs Vue: Which framework to choose?",
        content:
          "<p>I'm starting a new project and can't decide between <strong>React</strong> and <strong>Vue</strong>. Both seem great but I need help making a decision.</p><p><strong>Project details:</strong></p><ul><li>Medium-sized web app</li><li>Need good TypeScript support</li><li>Team of 3 developers</li><li>Timeline: 6 months</li></ul><p>What would you recommend and why? 🚀</p>",
        categoryIds: [1, 2], 
        authorIndex: 4,
      },
      {
        title: "My first website is live! 🎉",
        content:
          "<p>After 3 months of learning web development, I finally deployed my first portfolio website! 🎊</p><p>It's built with:</p><ul><li>HTML5 & CSS3</li><li>Vanilla JavaScript</li><li>Hosted on Netlify</li></ul><p>I know it's not perfect, but I'm so proud of myself! Thanks to everyone who helped me along the way. Any feedback is welcome! 💙</p>",
        categoryIds: [0, 2], 
        authorIndex: 5, 
      },
      {
        title: "Understanding async/await in JavaScript",
        content:
          "<p>Can someone explain <code>async/await</code> in simple terms? I keep getting confused with Promises...</p><p>Here's my code:</p><pre><code>async function fetchData() {\n  const response = await fetch('api/data');\n  const data = await response.json();\n  return data;\n}</code></pre><p>Is this the correct way to use it? When should I use <code>.then()</code> instead? 🤯</p>",
        categoryIds: [2, 3], 
        authorIndex: 6, 
      },
      {
        title: "Dark mode implementation tips",
        content:
          "<p>I want to add dark mode to my website. What's the best approach?</p><p>Should I use:</p><ol><li>CSS variables</li><li>JavaScript class toggling</li><li>Media queries (prefers-color-scheme)</li><li>All of the above?</li></ol><p>Also, how do you persist the user's preference? localStorage? 🌙</p>",
        categoryIds: [1, 2], 
        authorIndex: 7, 
      },
      {
        title: "Git workflow for beginners",
        content:
          "<p>I just learned about Git and GitHub. Can someone explain a basic workflow for solo projects?</p><p>My current understanding:</p><ol><li>git init</li><li>git add .</li><li>git commit -m 'message'</li><li>git push</li></ol><p>What about branches? When do I need them? And what's the difference between merge and rebase? 🌿</p>",
        categoryIds: [2, 3], 
        authorIndex: 8, 
      },
      {
        title: "Freelancing as a web developer - my experience",
        content:
          "<p>I've been freelancing for 2 years now. Here are my key learnings:</p><ul><li><strong>Pricing:</strong> Don't undervalue your work!</li><li><strong>Contracts:</strong> Always use them</li><li><strong>Communication:</strong> Over-communicate with clients</li><li><strong>Deadlines:</strong> Add buffer time</li><li><strong>Portfolio:</strong> Keep it updated</li></ul><p>Happy to answer any questions about freelancing! AMA 👨‍💻</p>",
        categoryIds: [0, 1],
        authorIndex: 9,
      },
      {
        title: "CSS Grid vs Flexbox: When to use what?",
        content:
          "<p>Still confused about when to use CSS Grid and when to use Flexbox. Can someone break it down for me?</p><p>I know:</p><ul><li>Flexbox = one-dimensional (rows OR columns)</li><li>Grid = two-dimensional (rows AND columns)</li></ul><p>But in practice, when do you choose one over the other? Real-world examples would be awesome! 📐</p>",
        categoryIds: [2, 3], 
        authorIndex: 1,
      },
      {
        title: "TypeScript is worth learning!",
        content:
          "<p>Just want to share my experience switching from JavaScript to TypeScript. At first, it felt like extra work, but now I can't imagine coding without it!</p><p><strong>Benefits I've noticed:</strong></p><ol><li>Fewer runtime errors</li><li>Better IDE autocomplete</li><li>Easier refactoring</li><li>Self-documenting code</li><li>Catches bugs before runtime</li></ol><p>If you're on the fence about learning TypeScript, DO IT! 🎯</p>",
        categoryIds: [1, 2], 
        authorIndex: 3, 
      },
      {
        title: "Responsive design tips for beginners",
        content:
          "<p>What are your best practices for responsive web design? I always struggle with making my sites look good on all devices.</p><p>Questions:</p><ul><li>Should I start with mobile-first?</li><li>What breakpoints do you use?</li><li>How do you test responsiveness?</li><li>rem vs em vs px?</li></ul><p>Any tutorials or resources would be helpful! 📱💻</p>",
        categoryIds: [2, 3], 
        authorIndex: 4, 
      },
      {
        title: "My coding setup and workspace tour",
        content:
          "<p>Thought I'd share my home office setup for those interested! 🖥️</p><p><strong>Hardware:</strong></p><ul><li>MacBook Pro M2</li><li>LG 27\" 4K monitor</li><li>Mechanical keyboard (Cherry MX Blue)</li><li>Logitech MX Master 3 mouse</li><li>Herman Miller chair</li></ul><p><strong>Software:</strong></p><ul><li>VS Code + extensions</li><li>iTerm2 + Oh My Zsh</li><li>Notion for notes</li><li>Figma for design</li></ul><p>What's your setup like? 💼</p>",
        categoryIds: [0, 1], 
        authorIndex: 5, 
      },
      {
        title: "API design best practices",
        content:
          "<p>Building my first REST API with Node.js/Express. What are the best practices I should follow?</p><p>Current questions:</p><ol><li>How to structure routes?</li><li>Error handling strategies?</li><li>Authentication: JWT vs sessions?</li><li>API versioning (/v1/, /v2/)?</li><li>Rate limiting?</li></ol><p>Any good resources or examples? 🚀</p>",
        categoryIds: [2, 3],
        authorIndex: 6, 
      },
      {
        title: "Frontend build tools comparison 2025",
        content:
          "<p>Let's discuss the current state of build tools. What are you using and why?</p><p><strong>Options:</strong></p><ul><li>Vite (super fast!)</li><li>Webpack (still popular)</li><li>Parcel (zero config)</li><li>Rollup (for libraries)</li><li>esbuild (blazing fast)</li></ul><p>I recently switched from Webpack to Vite and the DX improvement is amazing! Thoughts? ⚡</p>",
        categoryIds: [1, 2], 
        authorIndex: 7, 
      },
      {
        title: "Learning roadmap: Full-stack developer",
        content:
          "<p>Created a learning roadmap for aspiring full-stack devs. Feedback welcome!</p><p><strong>Frontend:</strong></p><ol><li>HTML/CSS/JavaScript basics</li><li>React or Vue</li><li>State management (Redux/Pinia)</li><li>TypeScript</li></ol><p><strong>Backend:</strong></p><ol><li>Node.js + Express</li><li>SQL (PostgreSQL)</li><li>REST APIs</li><li>Authentication</li></ol><p><strong>Tools:</strong></p><ol><li>Git/GitHub</li><li>Linux basics</li><li>Docker</li><li>AWS/Heroku</li></ol><p>What would you add/remove? 🗺️</p>",
        categoryIds: [2, 3],
        authorIndex: 8, 
      },
      {
        title: "Performance optimization techniques",
        content:
          "<p>My website is loading slowly. What are the most effective optimization techniques?</p><p>I've tried:</p><ul><li>✅ Image compression</li><li>✅ Minifying CSS/JS</li><li>❓ Code splitting</li><li>❓ Lazy loading</li><li>❓ CDN</li></ul><p>What should I focus on next? Also, how do you measure performance improvements? Lighthouse? 🚄</p>",
        categoryIds: [1, 2], 
        authorIndex: 9, 
      },
      {
        title: "Database choice: SQL vs NoSQL",
        content:
          "<p>Starting a new project and need to choose a database. When do you use SQL vs NoSQL?</p><p><strong>Project context:</strong></p><ul><li>Social media-like app</li><li>Users, posts, comments, likes</li><li>Complex relationships</li><li>Need for transactions</li></ul><p>I'm leaning towards PostgreSQL but everyone talks about MongoDB. Help me decide! 🗄️</p>",
        categoryIds: [1, 2, 3], 
        authorIndex: 1, 
      },
      {
        title: "Design patterns every developer should know",
        content:
          "<p>Let's discuss essential design patterns! Which ones do you use most frequently?</p><p><strong>My top 5:</strong></p><ol><li>Singleton</li><li>Factory</li><li>Observer</li><li>Module</li><li>MVC</li></ol><p>Can you explain real-world scenarios where each pattern shines? Also, which patterns are overrated? 🏗️</p>",
        categoryIds: [2], 
        authorIndex: 2, 
      },
      {
        title: "Coffee and code - what's your fuel?",
        content:
          "<p>Random fun question: What do you drink while coding? ☕</p><p>I'm a coffee addict (3-4 cups a day 😅). Black coffee in the morning, latte in the afternoon.</p><p>But I'm curious - are there any tea drinkers here? Energy drinks? Water gang? Share your coding fuel! 🥤</p><p>Also, does caffeine really help you code better or is it just placebo? 🤔</p>",
        categoryIds: [4], 
        authorIndex: 3, 
      },
    ];

    const posts = [];
    const now = Date.now();

    for (let i = 0; i < postTemplates.length; i++) {
      const template = postTemplates[i];
      const daysAgo = Math.floor(Math.random() * 30);
      const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);

      const post = {
        id: ValidationUtils.generateId(),
        authorId: users[template.authorIndex].id,
        title: template.title,
        content: template.content,
        status: "active",
        categoryIds: template.categoryIds.map((idx) => categories[idx].id),
        createdAt: createdAt,
      };
      posts.push(post);

      await db.query(
        `INSERT INTO posts (id, authorId, title, content, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          post.id,
          post.authorId,
          post.title,
          post.content,
          post.status,
          post.createdAt,
          post.createdAt,
        ]
      );

      // Связываем с категориями
      for (const categoryId of post.categoryIds) {
        await db.query(
          `INSERT INTO post_categories (postId, categoryId) VALUES (?, ?)`,
          [post.id, categoryId]
        );
      }
      console.log(`  ✅ "${post.title.substring(0, 50)}..."`);
    }

    console.log("\n💬 Creating comments...");
    const commentTemplates = [
      {
        postIndex: 0,
        authorIndex: 2,
        content:
          "Thanks for creating this forum! Looking forward to discussions. 🎉",
        parentId: null,
      },
      {
        postIndex: 0,
        authorIndex: 3,
        content:
          "Awesome! Finally a place to connect with fellow developers! 💻",
        parentId: null,
      },
      {
        postIndex: 0,
        authorIndex: 4,
        content: "This is exactly what we needed! Great work on the platform!",
        parentId: null,
      },
      {
        postIndex: 0,
        authorIndex: 0,
        content:
          "Welcome everyone! Don't hesitate to ask questions. We're here to help! 👋",
        parentId: null,
      },

      {
        postIndex: 1,
        authorIndex: 1,
        content:
          "I recommend starting with freeCodeCamp and MDN documentation. They're both free and comprehensive! 📚",
        parentId: null,
      },
      {
        postIndex: 1,
        authorIndex: 0,
        content:
          "Also check out javascript.info - it's an excellent resource for beginners! Very well structured.",
        parentId: null,
      },
      {
        postIndex: 1,
        authorIndex: 4,
        content:
          "Don't forget to build projects while learning! Theory is important but practice is everything. 🚀",
        parentId: null,
      },
      {
        postIndex: 1,
        authorIndex: 5,
        content:
          "Yes! HTML and CSS first, then JavaScript. You need to understand the basics of web structure.",
        parentId: null,
      },
      {
        postIndex: 1,
        authorIndex: 2,
        content: "Thanks everyone! So I should start with freeCodeCamp?",
        parentId: null,
      },

      {
        postIndex: 2,
        authorIndex: 1,
        content:
          "Great list! I'd add Bracket Pair Colorizer and Path Intellisense. Super useful! 🎨",
        parentId: null,
      },
      {
        postIndex: 2,
        authorIndex: 4,
        content:
          "Don't forget about REST Client - you can test APIs right in VS Code!",
        parentId: null,
      },
      {
        postIndex: 2,
        authorIndex: 6,
        content:
          "Emmet is built-in now, but make sure you learn the shortcuts. Saves tons of time! ⚡",
        parentId: null,
      },

      {
        postIndex: 3,
        authorIndex: 1,
        content:
          "For TypeScript support, React is probably better. More typing out of the box. 📘",
        parentId: null,
      },
      {
        postIndex: 3,
        authorIndex: 5,
        content:
          "Vue 3 with TypeScript is actually really good now! Don't count it out.",
        parentId: null,
      },
      {
        postIndex: 3,
        authorIndex: 7,
        content:
          "React has a bigger job market and more resources. That might matter for your team. 💼",
        parentId: null,
      },
      {
        postIndex: 3,
        authorIndex: 4,
        content: "Thanks! Leaning towards React based on your feedback.",
        parentId: null,
      },

      {
        postIndex: 4,
        authorIndex: 1,
        content: "Congratulations! 🎊 That's a huge milestone. Keep going!",
        parentId: null,
      },
      {
        postIndex: 4,
        authorIndex: 2,
        content:
          "Amazing! I remember my first deployment. Such a great feeling! 🚀",
        parentId: null,
      },
      {
        postIndex: 4,
        authorIndex: 0,
        content:
          "Well done! Would love to see the site if you're comfortable sharing the link.",
        parentId: null,
      },
      {
        postIndex: 4,
        authorIndex: 5,
        content: "Thank you all! This community is amazing! ❤️",
        parentId: null,
      },

      {
        postIndex: 5,
        authorIndex: 1,
        content:
          "Your code looks correct! async/await is just syntactic sugar for Promises. Much cleaner to read. ✨",
        parentId: null,
      },
      {
        postIndex: 5,
        authorIndex: 3,
        content:
          "Use .then() when you don't need to wait for the result, or for compatibility with older code.",
        parentId: null,
      },
      {
        postIndex: 5,
        authorIndex: 0,
        content:
          "Don't forget to wrap in try/catch for error handling! That's crucial.",
        parentId: null,
      },
      {
        postIndex: 5,
        authorIndex: 6,
        content: "Oh right! I totally forgot about error handling. Thanks! 🙏",
        parentId: null,
      },

      {
        postIndex: 6,
        authorIndex: 2,
        content:
          "CSS variables + JavaScript toggle + localStorage is the way to go! 🌙",
        parentId: null,
      },
      {
        postIndex: 6,
        authorIndex: 4,
        content:
          "Don't forget to respect prefers-color-scheme media query for initial load!",
        parentId: null,
      },
      {
        postIndex: 6,
        authorIndex: 7,
        content: "Thanks! I'll implement all three approaches.",
        parentId: null,
      },

      {
        postIndex: 7,
        authorIndex: 3,
        content:
          "For solo projects, you can work on main. But learning branches early is good practice! 🌿",
        parentId: null,
      },
      {
        postIndex: 7,
        authorIndex: 5,
        content:
          "Create a 'dev' branch for features, then merge to 'main' when ready. Keeps main stable.",
        parentId: null,
      },
      {
        postIndex: 7,
        authorIndex: 0,
        content:
          "Merge is simpler for beginners. Rebase is for advanced workflows. Start with merge! 🔀",
        parentId: null,
      },

      {
        postIndex: 8,
        authorIndex: 2,
        content: "How do you find clients? Upwork, or through networking?",
        parentId: null,
      },
      {
        postIndex: 8,
        authorIndex: 4,
        content: "What's your hourly rate range if you don't mind sharing?",
        parentId: null,
      },
      {
        postIndex: 8,
        authorIndex: 9,
        content:
          "I use Upwork initially, now mostly referrals. Rate: $50-100/hr depending on project. 💰",
        parentId: null,
      },

      {
        postIndex: 9,
        authorIndex: 3,
        content:
          "Use Flexbox for navigation bars, simple layouts. Grid for complex page layouts like dashboards. 📐",
        parentId: null,
      },
      {
        postIndex: 9,
        authorIndex: 6,
        content:
          "Sometimes you can use both together! Grid for overall layout, Flexbox for components inside.",
        parentId: null,
      },
      {
        postIndex: 9,
        authorIndex: 1,
        content: "That makes sense! Thanks for the clarification! 💡",
        parentId: null,
      },

      {
        postIndex: 10,
        authorIndex: 2,
        content: "100% agree! TypeScript has saved me from so many bugs. 🐛",
        parentId: null,
      },
      {
        postIndex: 10,
        authorIndex: 4,
        content: "The learning curve is steep at first but totally worth it!",
        parentId: null,
      },
      {
        postIndex: 10,
        authorIndex: 6,
        content: "Any tips for beginners starting with TypeScript?",
        parentId: null,
      },
      {
        postIndex: 10,
        authorIndex: 3,
        content:
          "Start with 'any' type, then gradually add proper types as you learn. Don't stress! 😊",
        parentId: null,
      },

      {
        postIndex: 11,
        authorIndex: 7,
        content:
          "Yes, mobile-first is the way! Start with min-width: 320px and scale up. 📱",
        parentId: null,
      },
      {
        postIndex: 11,
        authorIndex: 1,
        content:
          "I use Chrome DevTools device mode for testing. Also test on real devices!",
        parentId: null,
      },
      {
        postIndex: 11,
        authorIndex: 5,
        content:
          "Use rem for everything! It scales better than px. 1rem = 16px by default.",
        parentId: null,
      },

      {
        postIndex: 12,
        authorIndex: 2,
        content:
          "Nice setup! How do you like the Herman Miller chair? Worth the price? 💺",
        parentId: null,
      },
      {
        postIndex: 12,
        authorIndex: 8,
        content: "That M2 MacBook is a beast! Perfect for web dev. 💻",
        parentId: null,
      },
      {
        postIndex: 12,
        authorIndex: 5,
        content:
          "Chair is expensive but worth it for long coding sessions. My back thanks me! 😄",
        parentId: null,
      },

      {
        postIndex: 13,
        authorIndex: 0,
        content:
          "JWT is more scalable, sessions are simpler. Depends on your use case. 🔐",
        parentId: null,
      },
      {
        postIndex: 13,
        authorIndex: 3,
        content:
          "Use semantic HTTP status codes! 200, 201, 400, 401, 404, 500, etc.",
        parentId: null,
      },
      {
        postIndex: 13,
        authorIndex: 6,
        content: "Thanks! I'll go with JWT for my project.",
        parentId: null,
      },

      {
        postIndex: 14,
        authorIndex: 1,
        content:
          "Vite is amazing! The HMR is so fast. Never going back to Webpack. ⚡",
        parentId: null,
      },
      {
        postIndex: 14,
        authorIndex: 4,
        content:
          "Webpack still has its place for complex configurations though.",
        parentId: null,
      },

      {
        postIndex: 15,
        authorIndex: 1,
        content:
          "Solid roadmap! I'd add testing (Jest, React Testing Library). 🧪",
        parentId: null,
      },
      {
        postIndex: 15,
        authorIndex: 5,
        content: "Maybe add GraphQL as an alternative to REST?",
        parentId: null,
      },
      {
        postIndex: 15,
        authorIndex: 8,
        content: "Good suggestions! I'll update the roadmap. Thanks! 🙏",
        parentId: null,
      },

      {
        postIndex: 16,
        authorIndex: 2,
        content:
          "Code splitting is huge! Lazy load routes and heavy components. 🚀",
        parentId: null,
      },
      {
        postIndex: 16,
        authorIndex: 6,
        content: "Don't forget about caching! Service workers can help a lot.",
        parentId: null,
      },

      {
        postIndex: 17,
        authorIndex: 0,
        content:
          "For your use case, PostgreSQL is perfect! Complex relationships need SQL. 🗄️",
        parentId: null,
      },
      {
        postIndex: 17,
        authorIndex: 4,
        content:
          "MongoDB is great for flexible schemas, but you need strict relations. Go with Postgres!",
        parentId: null,
      },
      {
        postIndex: 17,
        authorIndex: 1,
        content: "Thanks! PostgreSQL it is! 💪",
        parentId: null,
      },

      {
        postIndex: 18,
        authorIndex: 5,
        content:
          "Observer pattern is everywhere in React (useEffect, event listeners)! 👀",
        parentId: null,
      },
      {
        postIndex: 18,
        authorIndex: 7,
        content:
          "I think Singleton is overused. Most cases don't actually need it.",
        parentId: null,
      },

      {
        postIndex: 19,
        authorIndex: 1,
        content:
          "Tea gang here! Green tea keeps me focused without jitters. 🍵",
        parentId: null,
      },
      {
        postIndex: 19,
        authorIndex: 4,
        content: "Water only! Staying hydrated is underrated. 💧",
        parentId: null,
      },
      {
        postIndex: 19,
        authorIndex: 7,
        content: "Coffee + water combo! Best of both worlds. ☕💧",
        parentId: null,
      },
      {
        postIndex: 19,
        authorIndex: 2,
        content: "Energy drinks gang! Red Bull gives me wings! 🦅",
        parentId: null,
      },
    ];

    const comments = [];
    const nowTime = Date.now();

    for (let i = 0; i < commentTemplates.length; i++) {
      const template = commentTemplates[i];
      const post = posts[template.postIndex];
      const hoursAgo = Math.floor(Math.random() * 24 * 7); 
      const commentCreatedAt = new Date(
        post.createdAt.getTime() + hoursAgo * 60 * 60 * 1000
      );

      const comment = {
        id: ValidationUtils.generateId(),
        authorId: users[template.authorIndex].id,
        postId: post.id,
        content: template.content,
        parentId: template.parentId,
        createdAt: commentCreatedAt,
      };
      comments.push(comment);

      await db.query(
        `INSERT INTO comments (id, authorId, postId, content, parentId, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`,
        [
          comment.id,
          comment.authorId,
          comment.postId,
          comment.content,
          comment.parentId,
          comment.createdAt,
          comment.createdAt,
        ]
      );
    }

    const replyTemplates = [
      {
        commentIndex: 0,
        authorIndex: 3,
        content:
          "Totally agree! Start with the basics and build from there. 👍",
      },
      {
        commentIndex: 4,
        authorIndex: 7,
        content:
          "Yes, freeCodeCamp is perfect for beginners! Very interactive.",
      },
      {
        commentIndex: 5,
        authorIndex: 8,
        content: "I second this! Bracket Pair Colorizer is a must-have.",
      },
      {
        commentIndex: 8,
        authorIndex: 2,
        content: "Good point! TypeScript is getting better in both frameworks.",
      },
      {
        commentIndex: 11,
        authorIndex: 6,
        content: "That feeling is amazing! Congrats again! 🎉",
      },
      {
        commentIndex: 15,
        authorIndex: 4,
        content: "Error handling is super important! Never skip it.",
      },
      {
        commentIndex: 20,
        authorIndex: 1,
        content: "Git branches become second nature after a while!",
      },
      {
        commentIndex: 23,
        authorIndex: 1,
        content: "Thanks for sharing the rates! Very helpful info.",
      },
      {
        commentIndex: 26,
        authorIndex: 7,
        content: "I use Grid + Flexbox combo all the time! Works great.",
      },
      {
        commentIndex: 28,
        authorIndex: 0,
        content: "TypeScript catches so many bugs during development! 💯",
      },
      {
        commentIndex: 31,
        authorIndex: 9,
        content: "Great tip! Start simple and add types gradually.",
      },
      {
        commentIndex: 34,
        authorIndex: 4,
        content: "rem units are definitely the way to go for scalability!",
      },
      {
        commentIndex: 37,
        authorIndex: 3,
        content: "Herman Miller chairs last forever! Investment in health.",
      },
      {
        commentIndex: 40,
        authorIndex: 7,
        content: "JWT is the standard now for modern APIs. 🔐",
      },
      {
        commentIndex: 43,
        authorIndex: 5,
        content: "Vite HMR is ridiculously fast! Game changer.",
      },
      {
        commentIndex: 45,
        authorIndex: 3,
        content: "Testing is crucial! Should be part of every roadmap.",
      },
      {
        commentIndex: 48,
        authorIndex: 8,
        content: "Code splitting can reduce initial load time by 50%+!",
      },
      {
        commentIndex: 52,
        authorIndex: 6,
        content: "PostgreSQL has better JSON support than MySQL IMO.",
      },
      {
        commentIndex: 56,
        authorIndex: 2,
        content: "Design patterns make code so much cleaner! 📚",
      },
      {
        commentIndex: 59,
        authorIndex: 5,
        content: "Coffee + dark chocolate = ultimate coding fuel! 🍫☕",
      },
    ];

    for (let i = 0; i < replyTemplates.length; i++) {
      const template = replyTemplates[i];
      const parentComment = comments[template.commentIndex];

      const replyCreatedAt = new Date(
        parentComment.createdAt.getTime() +
          (1 + Math.floor(Math.random() * 24)) * 60 * 60 * 1000
      );

      const reply = {
        id: ValidationUtils.generateId(),
        authorId: users[template.authorIndex].id,
        postId: parentComment.postId,
        content: template.content,
        parentId: parentComment.id, 
        createdAt: replyCreatedAt,
      };
      comments.push(reply);

      await db.query(
        `INSERT INTO comments (id, authorId, postId, content, parentId, status, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`,
        [
          reply.id,
          reply.authorId,
          reply.postId,
          reply.content,
          reply.parentId,
          reply.createdAt,
          reply.createdAt,
        ]
      );
    }

    console.log(
      `  ✅ Created ${comments.length} comments (including ${replyTemplates.length} replies)`
    );

    console.log("\n👍 Creating likes for posts...");
    const postLikes = [];

    for (const post of posts) {
      const likeCount = Math.floor(Math.random() * 6) + 3;
      const usersWhoLiked = [];

      for (
        let i = 0;
        i < likeCount && usersWhoLiked.length < users.length;
        i++
      ) {
        let randomUser;
        do {
          randomUser = users[Math.floor(Math.random() * users.length)];
        } while (
          usersWhoLiked.includes(randomUser.id) ||
          randomUser.id === post.authorId
        );

        usersWhoLiked.push(randomUser.id);
        const type = Math.random() < 0.8 ? "like" : "dislike"; 

        postLikes.push({
          userId: randomUser.id,
          entityId: post.id,
          type: type,
        });
      }
    }

    for (const like of postLikes) {
      await db.query(
        `INSERT INTO likes (id, authorId, entityId, entityType, type, createdAt)
         VALUES (?, ?, ?, 'post', ?, NOW())`,
        [ValidationUtils.generateId(), like.userId, like.entityId, like.type]
      );
    }
    console.log(`  ✅ Created ${postLikes.length} post likes`);

    console.log("\n👍 Creating likes for comments...");
    const commentLikes = [];

    for (const comment of comments) {
      const likeCount = Math.floor(Math.random() * 5) + 1;
      const usersWhoLiked = [];

      for (
        let i = 0;
        i < likeCount && usersWhoLiked.length < users.length;
        i++
      ) {
        let randomUser;
        do {
          randomUser = users[Math.floor(Math.random() * users.length)];
        } while (
          usersWhoLiked.includes(randomUser.id) ||
          randomUser.id === comment.authorId
        );

        usersWhoLiked.push(randomUser.id);
        const type = Math.random() < 0.75 ? "like" : "dislike"; 

        commentLikes.push({
          userId: randomUser.id,
          entityId: comment.id,
          type: type,
        });
      }
    }

    for (const like of commentLikes) {
      await db.query(
        `INSERT INTO likes (id, authorId, entityId, entityType, type, createdAt)
         VALUES (?, ?, ?, 'comment', ?, NOW())`,
        [ValidationUtils.generateId(), like.userId, like.entityId, like.type]
      );
    }
    console.log(`  ✅ Created ${commentLikes.length} comment likes`);

    console.log("\n⭐ Creating favorites...");
    const favorites = [];

    for (const user of users) {
      const favoriteCount = Math.floor(Math.random() * 5) + 3;
      const favoritedPosts = [];

      for (
        let i = 0;
        i < favoriteCount && favoritedPosts.length < posts.length;
        i++
      ) {
        let randomPost;
        do {
          randomPost = posts[Math.floor(Math.random() * posts.length)];
        } while (
          favoritedPosts.includes(randomPost.id) ||
          randomPost.authorId === user.id
        );

        favoritedPosts.push(randomPost.id);
        favorites.push({
          userId: user.id,
          postId: randomPost.id,
        });
      }
    }

    for (const fav of favorites) {
      await db.query(
        `INSERT INTO favorites (id, userId, postId, createdAt, updatedAt)
         VALUES (?, ?, ?, NOW(), NOW())`,
        [ValidationUtils.generateId(), fav.userId, fav.postId]
      );
    }
    console.log(`  ✅ Created ${favorites.length} favorites`);

    console.log("\n🔄 Updating counters...");

    await db.query(`
      UPDATE posts p
      SET commentsCount = (
        SELECT COUNT(*) FROM comments c WHERE c.postId = p.id AND c.status = 'active'
      )
    `);

    await db.query(`
      UPDATE posts p
      SET likesCount = (
        SELECT COUNT(*) FROM likes l WHERE l.entityId = p.id AND l.entityType = 'post' AND l.type = 'like'
      ) - (
        SELECT COUNT(*) FROM likes l WHERE l.entityId = p.id AND l.entityType = 'post' AND l.type = 'dislike'
      )
    `);

    await db.query(`
      UPDATE comments c
      SET likesCount = (
        SELECT COUNT(*) FROM likes l WHERE l.entityId = c.id AND l.entityType = 'comment' AND l.type = 'like'
      ) - (
        SELECT COUNT(*) FROM likes l WHERE l.entityId = c.id AND l.entityType = 'comment' AND l.type = 'dislike'
      )
    `);

    console.log(`  ✅ Counters updated!`);

    console.log("\n🎉 Fresh test data created!");
    console.log("\n📋 Login credentials:");
    console.log("  admin / password123 (Admin)");
    console.log("  testuser / password123 (User)");
    console.log("  john / password123 (User)");
    console.log("  sarah / password123 (User)");
    console.log("  mike / password123 (User)");
    console.log("  emily / password123 (User)");
    console.log("  alex / password123 (User)");
    console.log("  kate / password123 (User)");
    console.log("  tom / password123 (User)");
    console.log("  lisa / password123 (User)");
    console.log("\n📊 Summary:");
    console.log(`  ${users.length} users`);
    console.log(`  ${categories.length} categories`);
    console.log(`  ${posts.length} posts`);
    console.log(`  ${comments.length} comments`);
    console.log(`  ${postLikes.length} post likes`);
    console.log(`  ${commentLikes.length} comment likes`);
    console.log(`  ${favorites.length} favorites`);
    console.log(
      `\n💡 Total interactions: ${
        postLikes.length + commentLikes.length + favorites.length
      }`
    );
  } catch (error) {
    console.error("❌ Error seeding data:", error.message);
    throw error;
  }
};

const seedTestUsers = seedTestData;

console.log("🔧 Seed script starting...");
console.log("import.meta.url:", import.meta.url);
console.log("process.argv[1]:", process.argv[1]);

const isMainModule =
  import.meta.url.includes("seed.js") &&
  (process.argv[1]?.includes("seed.js") || process.argv[1]?.includes("seed"));

if (isMainModule) {
  console.log("✅ Running as main module");
  seedTestUsers()
    .then(() => {
      console.log("✅ Seeding completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Seeding failed:", error);
      process.exit(1);
    });
} else {
  console.log("⚠️ Running as imported module");
}

export default seedTestUsers;
