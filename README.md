# 🌐 USOF Forum - Full-Stack Application

A full-featured Q&A forum platform (StackOverflow-like) with modern React frontend and robust Node.js backend. The project demonstrates production-ready architecture, advanced features (nested comments, likes, favorites, admin panel), and comprehensive security.

---

## 📸 Screenshots

> _Example screenshots of the application in use_

![Forum Homepage](./screenshots/forum-home.png)
![Post Detail with Nested Comments](./screenshots/post-detail.png)
![Admin Panel Dashboard](./screenshots/admin-dashboard.png)
![User Profile](./screenshots/user-profile.png)

---

## ✨ Project Features

### Backend
- **RESTful API** with advanced functionality
- **JWT authentication** (access/refresh tokens, HttpOnly cookies)
- **Role system** (User/Admin) with flexible permissions
- **Modular MVC architecture** (SOLID principles)
- **Comprehensive security** (validation, sanitization, attack protection)
- **Advanced API** (pagination, filtering, search, sorting)
- **File upload system** (avatars with type/size validation)
- **Optimized database** (indexes, foreign keys, relations)
- **Email notifications** (Mailtrap for dev, easy switch to real SMTP)

### Frontend
- **React 18** with modern hooks and functional components
- **Redux Toolkit** for global state management
- **React Router** for client-side routing
- **Custom SVG icons** for professional UI (no emojis!)
- **Responsive design** (mobile-first approach)
- **Form validation** (react-hook-form + Yup)
- **Toast notifications** for user feedback
- **Authentication flow** (login, register, password reset, email verification)

### Core Features
- **Posts & Categories** - Create, edit, delete posts with category tags
- **Nested Comments** - Unlimited reply depth with @username mentions
- **Likes System** - Like/dislike posts and comments with real-time counters
- **Favorites** - Bookmark posts for later reading
- **User Profiles** - View profiles, posts, statistics
- **Admin Panel** - Comprehensive dashboard for managing users, posts, categories, comments
- **Search & Filters** - Find posts by title, content, category, author
- **Pagination** - Efficient loading of large datasets

---

## 🏗️ Requirements & Dependencies

- **Node.js** 18+
- **MySQL** 8.0+
- **npm** or **yarn**
- [Mailtrap](https://mailtrap.io/) account (for email testing)

**Backend dependencies:**
- express, mysql2, nodemailer, bcrypt, jsonwebtoken, multer, cors, cookie-parser, dotenv

**Frontend dependencies:**
- react, react-dom, react-router-dom, redux, @reduxjs/toolkit
- react-hook-form, yup, axios
- vite (build tool)

---

## 🚀 Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/andreo-kalashnello/forum.git
cd forum

# Install backend dependencies
cd back
npm install

# Install frontend dependencies
cd ../front
npm install
```

### 2. Configure Environment

**Backend:** Copy `.env.example` to `.env.local` in `/back` directory:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=forum_user
DB_PASSWORD=forum_password_2024
DB_NAME=forum_local

JWT_SECRET=your-super-secret-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-key-change-in-production

# Mailtrap SMTP for dev
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_mailtrap_user
SMTP_PASS=your_mailtrap_pass

# Email settings
FROM_EMAIL=noreply@forum.local
FROM_NAME=Forum Team
```

**Frontend:** Create `.env` in `/front` directory (optional):

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Initialize Database

```bash
cd back

# Create database and tables
npm run db:create

# Seed with test data (users, posts, categories, comments)
npm run db:seed

# Or use simple seed for minimal data
npm run db:seed:simple
```

**Test accounts after seeding:**
- Admin: `admin` / `admin123`
- User 1: `john_doe` / `password123`
- User 2: `jane_smith` / `password123`

### 4. Start the Application

**Terminal 1 - Backend:**
```bash
cd back
npm start
# API: http://localhost:5000/api
# Uploads: http://localhost:5000/uploads
```

**Terminal 2 - Frontend:**
```bash
cd front
npm run dev
# App: http://localhost:3000
```

### 5. Access the Application

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
- **Admin Panel**: [http://localhost:3000/admin](http://localhost:3000/admin) (requires admin role)

---

## 🧪 Quick API Test

```bash
# Health check
curl http://localhost:5000/api

# Test login (admin/admin123)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usernameOrEmail":"admin","password":"admin123"}'

# Get all posts
curl http://localhost:5000/api/posts

# Get user profile
curl http://localhost:5000/api/users/1
```

---

## 🏗️ Project Structure

```
forum/
├── back/                   # Backend (Node.js + Express)
│   ├── index.js            # App entry point
│   ├── config.js           # Environment config
│   ├── db/                 # Database connection, schema, migrations, seeds
│   │   ├── database.js     # MySQL connection pool
│   │   ├── schema.js       # Table creation SQL
│   │   ├── seed.js         # Test data seeding
│   │   └── migrations/     # Database migrations
│   ├── middleware/         # Auth, validation, upload middleware
│   │   ├── auth.js         # JWT authentication
│   │   ├── upload.js       # Multer file upload
│   │   └── index.js        # Middleware exports
│   ├── modules/            # MVC modules
│   │   ├── Auth/           # Authentication (login, register, password reset)
│   │   ├── Users/          # User management
│   │   ├── Posts/          # Posts CRUD
│   │   ├── Comments/       # Nested comments with replies
│   │   ├── Categories/     # Post categories
│   │   ├── Likes/          # Like/dislike system
│   │   └── Favorites/      # Bookmark posts
│   ├── utils/              # Helper utilities
│   │   ├── validation.js   # Input validation & sanitization
│   │   ├── jwt-token.js    # JWT generation/verification
│   │   └── password.js     # Password hashing
│   ├── tests/              # API tests
│   └── public/uploads/     # Uploaded files (avatars)
│
├── front/                  # Frontend (React + Redux)
│   ├── src/
│   │   ├── App.jsx         # Main app component
│   │   ├── main.jsx        # React entry point
│   │   ├── api/            # API client (axios)
│   │   │   ├── auth.api.js
│   │   │   ├── posts.api.js
│   │   │   ├── comments.api.js
│   │   │   ├── likes.api.js
│   │   │   └── favorites.api.js
│   │   ├── components/     # Reusable components
│   │   │   ├── common/     # Loader, Icons, Toast, etc.
│   │   │   ├── comments/   # CommentThread, CommentItem, CommentForm
│   │   │   ├── likes/      # LikeButton
│   │   │   ├── posts/      # PostCard, PostList
│   │   │   └── routes/     # PrivateRoute, AdminRoute
│   │   ├── pages/          # Page components
│   │   │   ├── Auth/       # Login, Register, Password Reset
│   │   │   ├── Posts/      # PostsPage, PostDetailPage, CreatePostPage
│   │   │   ├── Profile/    # ProfilePage
│   │   │   ├── Categories/ # CategoriesPage
│   │   │   └── Admin/      # AdminDashboard, AdminUsers, AdminPosts, etc.
│   │   ├── store/          # Redux store
│   │   │   ├── store.js    # Store configuration
│   │   │   └── slices/     # Redux slices (auth, posts, comments, etc.)
│   │   ├── context/        # React Context (Toast)
│   │   ├── styles/         # Global styles
│   │   └── utils/          # Helper functions
│   ├── public/             # Static assets
│   ├── index.html          # HTML template
│   ├── vite.config.js      # Vite configuration
│   └── package.json
│
├── admin-panel/            # Admin panel (Kottster - experimental)
├── README.md               # This file
└── *.md                    # Documentation files
```

---

## 📚 API Endpoints

### Auth (8 endpoints)
- `POST /api/auth/register` – Register new user
- `POST /api/auth/login` – Login with username/email
- `POST /api/auth/logout` – Logout (clear tokens)
- `POST /api/auth/refresh` – Refresh access token
- `POST /api/auth/forgot-password` – Request password reset email
- `POST /api/auth/reset-password/:token` – Confirm password reset
- `GET /api/auth/verify-email/:token` – Email verification
- `GET /api/auth/me` – Get current user info

### Users (10 endpoints)
- `GET /api/users` – List all users (admin, pagination/filters)
- `GET /api/users/:id` – Get user profile
- `GET /api/users/:id/posts` – Get user's posts
- `PATCH /api/users/:id` – Update user profile
- `POST /api/users/:id/avatar` – Upload user avatar
- `DELETE /api/users/:id/avatar` – Delete user avatar
- `PATCH /api/users/:id/block` – Block/unblock user (admin)
- `PATCH /api/users/:id/role` – Change user role (admin)
- `DELETE /api/users/:id` – Delete user (admin)
- `GET /api/users/stats` – Get user statistics (admin)

### Posts (12 endpoints)
- `GET /api/posts` – List posts (pagination, filters, search, sorting)
- `GET /api/posts/:id` – Get single post with details
- `POST /api/posts` – Create new post (auth required)
- `PATCH /api/posts/:id` – Update post (owner/admin)
- `DELETE /api/posts/:id` – Delete post (owner/admin)
- `GET /api/posts/:id/comments` – Get post comments (nested tree)
- `GET /api/posts/:id/likes` – Get post likes
- `POST /api/posts/:id/like` – Like post
- `POST /api/posts/:id/dislike` – Dislike post
- `DELETE /api/posts/:id/like` – Remove like/dislike
- `GET /api/posts/:id/categories` – Get post categories
- `POST /api/posts/:id/categories` – Add category to post

### Comments (7 endpoints)
- `GET /api/comments` – List all comments (admin)
- `GET /api/comments/:id` – Get single comment
- `POST /api/comments` – Create comment or reply (auth)
- `PATCH /api/comments/:id` – Update comment (owner/admin)
- `DELETE /api/comments/:id` – Delete comment (owner/admin)
- `POST /api/comments/:id/like` – Like comment
- `POST /api/comments/:id/dislike` – Dislike comment

### Categories (5 endpoints)
- `GET /api/categories` – List all categories
- `GET /api/categories/:id` – Get single category
- `POST /api/categories` – Create category (admin)
- `PATCH /api/categories/:id` – Update category (admin)
- `DELETE /api/categories/:id` – Delete category (admin)

### Favorites (4 endpoints)
- `GET /api/favorites` – Get user's favorite posts (auth)
- `POST /api/favorites/:postId` – Add post to favorites
- `DELETE /api/favorites/:postId` – Remove from favorites
- `GET /api/favorites/check/:postId` – Check if favorited

**Total: 46 API endpoints**

---

## 🏗️ Algorithm & Architecture

### Backend Architecture
- **MVC Pattern:** Each module (Auth, Users, Posts, Comments, etc.) is split into controller, service, and model for separation of concerns
- **Routing:** All API endpoints are grouped under `/api` and use Express routers for modularity
- **Authentication:** JWT tokens (access/refresh) are issued on login, stored in HttpOnly cookies for security
- **Authorization:** Middleware checks user roles and resource ownership for protected routes
- **Validation:** All input is validated and sanitized to prevent SQL injection and XSS attacks
- **Password Security:** Passwords are hashed with bcrypt (12 rounds)
- **File Uploads:** Multer handles avatar uploads, with MIME type/size checks and unique filenames (UUID)
- **Email:** Nodemailer sends emails via Mailtrap in dev; can be switched to real SMTP for production
- **Database:** MySQL with normalized schema, foreign keys, and indexes for performance

### Frontend Architecture
- **Component Structure:** Atomic design pattern with reusable components (common, features, pages)
- **State Management:** Redux Toolkit for global state (auth, posts, comments), local state for UI
- **Routing:** React Router with protected routes (PrivateRoute, AdminRoute)
- **API Communication:** Axios with interceptors for auth headers and token refresh
- **Form Handling:** react-hook-form for controlled forms with Yup schema validation
- **Error Handling:** Centralized error handling with toast notifications
- **Code Splitting:** Lazy loading for routes to improve initial load time

### Database Schema
- **users** - User accounts with roles, email verification, blocking
- **posts** - Forum posts with author, title, content, status
- **comments** - Nested comments with parentId for reply threading
- **categories** - Post categories with titles and descriptions
- **post_categories** - Many-to-many relationship between posts and categories
- **likes** - Like/dislike system for posts and comments
- **favorites** - User bookmarks for posts
- **password_reset_tokens** - Temporary tokens for password reset flow
- **refresh_tokens** - JWT refresh tokens with expiration

### Key Algorithms

**Nested Comments Tree Building:**
```javascript
// Build comment tree from flat array using Map for O(n) complexity
function buildCommentTree(comments) {
  const map = new Map();
  const roots = [];
  
  // First pass: create map of all comments
  comments.forEach(comment => {
    comment.replies = [];
    map.set(comment.id, comment);
  });
  
  // Second pass: build tree structure
  comments.forEach(comment => {
    if (comment.parentId) {
      const parent = map.get(comment.parentId);
      if (parent) parent.replies.push(comment);
    } else {
      roots.push(comment);
    }
  });
  
  return roots;
}
```

**JWT Token Refresh Flow:**
1. Access token expires (15min)
2. Frontend receives 401 response
3. Axios interceptor automatically calls `/api/auth/refresh` with refresh token (HttpOnly cookie)
4. Backend verifies refresh token, issues new access token
5. Original request retried with new access token
6. If refresh token expired → user logged out

**Pagination & Filtering:**
- Cursor-based pagination for efficient large dataset handling
- Server-side filtering by category, author, status, date range
- Full-text search using MySQL MATCH AGAINST for posts
- Sorting by date, likes, comments count

---

## 📝 Development Scripts

### Backend
```bash
npm start              # Start server (production)
npm run dev            # Dev mode with nodemon
npm run db:create      # Create database and tables
npm run db:seed        # Seed test data (full)
npm run db:seed:simple # Seed minimal data
npm run db:reset       # Reset database (drop + create + seed)
npm run test           # Run all tests
npm run test:auth      # Run auth tests only
npm run test:api       # Run API endpoint tests
```

### Frontend
```bash
npm run dev            # Start dev server (Vite)
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # ESLint check
npm run lint:fix       # Auto-fix linting issues
```

---

## 🎨 UI/UX Features

### Custom SVG Icon System
All icons are custom-designed SVG components using `currentColor` for theme flexibility:
- **EyeIcon / EyeOffIcon** - Password visibility toggle
- **ThumbUpIcon / ThumbDownIcon** - Like/dislike with filled state
- **UsersIcon, PostsIcon, CategoriesIcon, CommentsIcon** - Admin navigation
- **TrashIcon, ViewIcon, ReplyIcon** - Action buttons
- **DashboardIcon** - Admin dashboard

**Icon Sizing Convention:**
- 28px: Page headers
- 24px: Dashboard stat cards
- 20px: Navigation links
- 18px: Like buttons, quick actions
- 16px: Action buttons (view, delete, reply)

### Responsive Design Breakpoints
```css
/* Mobile First */
@media (min-width: 576px) { /* Small devices */ }
@media (min-width: 768px) { /* Tablets */ }
@media (min-width: 992px) { /* Desktops */ }
@media (min-width: 1200px) { /* Large screens */ }
```

### Theme & Colors
- **Primary**: #1da1f2 (Twitter blue)
- **Success**: #28a745
- **Danger**: #dc3545
- **Warning**: #ffc107
- **Gray Scale**: #f8f9fa → #212529
- **Hover Effects**: scale(1.1), opacity transitions

---

## 🛡️ Security Features

### Authentication Security
- JWT access tokens (15min expiry) + refresh tokens (7 days)
- HttpOnly cookies for refresh tokens (XSS protection)
- Bcrypt password hashing (12 rounds)
- Email verification required for new accounts
- Password reset with time-limited tokens (1 hour)

### Input Validation & Sanitization
- All inputs validated with Yup schemas
- SQL injection prevention (parameterized queries)
- XSS prevention (HTML escaping, Content-Security-Policy)
- File upload validation (MIME type, size limits)
- Rate limiting on sensitive endpoints (login, password reset)

### Authorization
- Role-based access control (User, Admin)
- Resource ownership checks (edit/delete own content only)
- Admin-only routes protected by middleware
- Frontend route guards (PrivateRoute, AdminRoute)

### CORS Configuration
```javascript
// Configured CORS for production
cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
})
```

---

## 📚 CBL Progress & Reflection

### Engage
- **Challenge:** Build a secure, scalable full-stack forum with modern features (nested comments, likes, admin panel, favorites)
- **Goal:** Deliver a production-ready application with clean architecture, comprehensive documentation, and real-world functionality

### Investigate
- **Research:** Studied best practices for Node.js/Express, React/Redux, JWT authentication, MySQL optimization, and security
- **Design:** Planned modular architecture (MVC backend, component-based frontend), database schema, and API contracts
- **Prototyping:** Implemented core modules (Auth, Users, Posts), tested with Postman and React DevTools

### Act
- **Implementation:** Developed 46 API endpoints across 6 modules, built React frontend with 20+ pages/components
- **Testing:** Manual testing of all user flows, automated tests for critical backend functionality
- **Challenges Faced:**
  - SMTP configuration (Gmail blocks) → Solved with Mailtrap for dev environment
  - Nested comments rendering (flat → nested jump) → Fixed with Redux reload after mutations
  - Token refresh race conditions → Implemented Axios request queuing
  - Admin panel icon consistency → Created custom SVG icon system
- **Reflection:** The modular architecture made it easy to add features incrementally. Clear separation of concerns (MVC, Redux slices) improved maintainability.

### Lessons Learned
- **Backend:** Proper error handling and validation are critical; invest time early
- **Frontend:** Redux Toolkit significantly reduces boilerplate; use it for complex state
- **Security:** Never trust client input; validate and sanitize everything
- **UX:** Small details (loading states, toast notifications, hover effects) make a big difference
- **Documentation:** Keep docs updated as you code; much easier than retroactive documentation

---

## ❓ FAQ

**Q: Why use Mailtrap for email?**  
A: Mailtrap is an industry-standard tool for safely testing email delivery in development. Real SMTP (like Gmail) often blocks test emails due to security, port, or spam issues. In production, you can switch to any SMTP provider by changing config.

**Q: How secure is the application?**  
A: All sensitive data is validated, sanitized, and hashed. JWT tokens are stored in HttpOnly cookies. Role-based access and resource ownership are enforced. However, for production, additional measures recommended: HTTPS, rate limiting, CAPTCHA on registration, security headers (Helmet.js).

**Q: How to deploy to production?**  
A: 
- Backend: Use PM2 or Docker, configure environment variables, use production DB (not local MySQL), enable HTTPS
- Frontend: Build with `npm run build`, serve static files with Nginx or host on Vercel/Netlify
- Database: Use managed MySQL service (AWS RDS, DigitalOcean, PlanetScale)

**Q: How to extend the project?**  
A: Add new modules in `/back/modules` and `/front/src/pages`. Follow existing patterns (MVC for backend, component structure for frontend). Update routes, services, and Redux slices as needed. The architecture is modular and easy to scale.

**Q: How to add real-time features (live chat, notifications)?**  
A: Integrate Socket.io for WebSocket connections. Create a new module for real-time events, emit events from backend on certain actions (new comment, new like), listen on frontend and update UI.

**Q: Can I use this project commercially?**  
A: Yes, the project is open-source. However, please review and comply with all dependencies' licenses.

---

## 🚀 Future Enhancements

- [ ] Real-time notifications with Socket.io
- [ ] Dark mode theme toggle
- [ ] Markdown support for post content
- [ ] Image uploads for posts (not just avatars)
- [ ] User reputation/karma system
- [ ] Post tagging system (separate from categories)
- [ ] Advanced search with Elasticsearch
- [ ] Email digest for new posts (weekly/daily)
- [ ] Two-factor authentication (2FA)
- [ ] OAuth login (Google, GitHub)
- [ ] Mobile app (React Native)
- [ ] Post drafts and scheduled publishing
- [ ] Comment moderation tools
- [ ] Analytics dashboard (post views, user activity)

---

## 👥 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Please ensure:
- Code follows existing style conventions
- All tests pass
- New features include appropriate tests
- Documentation is updated

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👨‍💻 Author

**Andreo Kalashnello**
- GitHub: [@andreo-kalashnello](https://github.com/andreo-kalashnello)
- Project Link: [https://github.com/andreo-kalashnello/forum](https://github.com/andreo-kalashnello/forum)

---

## 🙏 Acknowledgments

- Inspired by StackOverflow, Reddit, and other Q&A platforms
- Icons designed from scratch using SVG
- Built as part of CBL (Challenge-Based Learning) project
- Thanks to the open-source community for amazing tools and libraries

---

**⭐ If you find this project helpful, please give it a star!**
