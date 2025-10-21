import jwt from "jsonwebtoken";
import {
  JWT_SECRET,
  ACCESS_TOKEN_LIFETIME,
  REFRESH_TOKEN_LIFETIME,
  ACCESS_TOKEN_NAME,
  REFRESH_TOKEN_NAME
} from "../config.js";

const cookieOptions = {
  httpOnly: true,
  secure: false, // в продакшене должно быть true (HTTPS)
  sameSite: 'lax',
  path: '/'
};

// Время жизни в миллисекундах
const parseLifetime = (lifetime) => {
  const timeValue = parseInt(lifetime);
  const timeUnit = lifetime.slice(-1);
  
  switch (timeUnit) {
    case 'm': return timeValue * 60 * 1000; // минуты
    case 'h': return timeValue * 60 * 60 * 1000; // часы  
    case 'd': return timeValue * 24 * 60 * 60 * 1000; // дни
    default: return timeValue * 1000; // секунды
  }
};

class JWTUtils {
  static generateAccessToken = (userId, username, role) =>
    jwt.sign({ userId, username, role }, JWT_SECRET, {
      expiresIn: ACCESS_TOKEN_LIFETIME,
    });

  static generateRefreshToken = (userId, username, role) =>
    jwt.sign({ userId, username, role }, JWT_SECRET, {
      expiresIn: REFRESH_TOKEN_LIFETIME,
    });

  static verifyToken = (token) => {
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      const e = new Error("Invalid or expired token");
      e.status = 401;
      throw e;
    }
    return payload;
  };

  static generateHttpOnlyCookie = (res, access, refresh) => {
    return res
      .cookie(ACCESS_TOKEN_NAME, access, {
        ...cookieOptions,
        maxAge: parseLifetime(ACCESS_TOKEN_LIFETIME),
      })
      .cookie(REFRESH_TOKEN_NAME, refresh, {
        ...cookieOptions,
        maxAge: parseLifetime(REFRESH_TOKEN_LIFETIME),
      });
  };

  static clearHttpOnlyCookie = (res) => {
    return res
      .clearCookie(ACCESS_TOKEN_NAME, cookieOptions)
      .clearCookie(REFRESH_TOKEN_NAME, cookieOptions);
  };
}

export default JWTUtils;
