import { JWTUtils } from "../utils/index.js";
import { ACCESS_TOKEN_NAME, REFRESH_TOKEN_NAME } from "../config.js";
import { AUTH_MESSAGES, AUTH_ROLES } from "../modules/Auth/Auth.constants.js";

export const requireAuth = (req, res, next) => {
  try {
    
    let accessToken = req.cookies[ACCESS_TOKEN_NAME];

    
    if (!accessToken) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        accessToken = authHeader.substring(7); 
      }
    }

    if (!accessToken) {
      return res.status(401).json({
        message: AUTH_MESSAGES.TOKEN_REQUIRED,
      });
    }

    const payload = JWTUtils.verifyToken(accessToken);
    req.user = payload; 
    req.accessToken = accessToken;

    next();
  } catch (error) {
    return res.status(401).json({
      message: AUTH_MESSAGES.INVALID_TOKEN,
    });
  }
};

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

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== AUTH_ROLES.ADMIN) {
    return res.status(403).json({
      message: AUTH_MESSAGES.FORBIDDEN,
    });
  }
  next();
};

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
    next();
  }
};
