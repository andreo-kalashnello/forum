import { JWTUtils } from "../utils/index.js";
import { ACCESS_TOKEN_NAME, REFRESH_TOKEN_NAME } from "../config.js";
import { AUTH_MESSAGES, AUTH_ROLES } from "../modules/Auth/Auth.constants.js";

// Middleware для проверки access токена
export const requireAuth = (req, res, next) => {
  try {
    // Проверяем токен в cookies (основной способ)
    let accessToken = req.cookies[ACCESS_TOKEN_NAME];

    // Если токена в cookies нет, проверяем Authorization header (для API тестов)
    if (!accessToken) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        accessToken = authHeader.substring(7); // Убираем "Bearer "
      }
    }

    if (!accessToken) {
      return res.status(401).json({
        message: AUTH_MESSAGES.TOKEN_REQUIRED,
      });
    }

    const payload = JWTUtils.verifyToken(accessToken);
    req.user = payload; // { userId, username, role }
    req.accessToken = accessToken;

    next();
  } catch (error) {
    return res.status(401).json({
      message: AUTH_MESSAGES.INVALID_TOKEN,
    });
  }
};

// Middleware для проверки refresh токена
export const requireRefreshToken = (req, res, next) => {
  try {
    const refreshToken = req.cookies[REFRESH_TOKEN_NAME];

    if (!refreshToken) {
      return res.status(401).json({
        message: AUTH_MESSAGES.REFRESH_TOKEN_REQUIRED,
      });
    }

    req.refreshToken = refreshToken;
    next();
  } catch (error) {
    return res.status(401).json({
      message: AUTH_MESSAGES.INVALID_TOKEN,
    });
  }
};

// Middleware для проверки роли админа
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== AUTH_ROLES.ADMIN) {
    return res.status(403).json({
      message: AUTH_MESSAGES.FORBIDDEN,
    });
  }
  next();
};

// Middleware для проверки владельца ресурса или админа
export const requireOwnerOrAdmin = (resourceUserIdField = "userId") => {
  return (req, res, next) => {
    const resourceUserId =
      req.params[resourceUserIdField] || req.body[resourceUserIdField];

    if (
      req.user.role === AUTH_ROLES.ADMIN ||
      req.user.userId === resourceUserId
    ) {
      next();
    } else {
      return res.status(403).json({
        message: AUTH_MESSAGES.FORBIDDEN,
      });
    }
  };
};

// Опциональная аутентификация (не выдает ошибку если токена нет)
export const optionalAuth = (req, res, next) => {
  try {
    const accessToken = req.cookies[ACCESS_TOKEN_NAME];

    if (accessToken) {
      const payload = JWTUtils.verifyToken(accessToken);
      req.user = payload;
      req.accessToken = accessToken;
    }

    next();
  } catch (error) {
    // Игнорируем ошибки токена при optional auth
    next();
  }
};
