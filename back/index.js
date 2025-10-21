import express from "express";
import cors from "cors";
import { PORT, HOST, NODE_ENV, FRONT_HOST, FRONT_PORT } from "./config.js";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import router from "./modules/index.js";

const app = express();
export default app;
export const server = createServer(app);

// CORS настройки - разрешаем фронтенду получать httpOnly cookies
app.use(
	cors({
		origin: (origin, callback) => {
			// В разработке разрешаем все localhost запросы
			if (!origin || 
				origin.startsWith(`http://${FRONT_HOST}:${FRONT_PORT}`) ||
				origin.startsWith('http://localhost:3000') ||
				origin.startsWith('http://127.0.0.1:3000')) {
				return callback(null, true);
      }
      console.warn('CORS blocked origin:', origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Статические файлы (аватары, изображения в постах)
app.use('/uploads', express.static("public/uploads"));

// Автопарсинг JSON запросов
app.use(express.json({ limit: '10mb' }));

// Автопарсинг cookies из запросов
app.use(cookieParser());

// Точка входа API

// Эндпоинт для проверки работоспособности сервера (healthcheck)
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api", (req, res) => {
  res.json({ 
    message: "Welcome to USOF Forum API!",
    version: "1.0.0",
    documentation: "/api/docs"
  });
});

// 👇 Модули API (auth, users, posts, categories, comments, likes)
app.use("/api", router);

// Глобальный обработчик 404
app.use((req, res) => {
  res.status(404).json({ 
    message: "Endpoint not found",
    path: req.path,
    method: req.method
  });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
    ...(NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Запуск HTTP-сервера

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`🚀 Environment: ${NODE_ENV}`);
    console.log(`🌐 Server started: http://${HOST}:${PORT}/api`);
    console.log(`📁 Static files: http://${HOST}:${PORT}/uploads`);
  });
}
