import AuthModel from "./Auth.model.js";
import { JWTUtils, PasswordUtils, ValidationUtils } from "../../utils/index.js";
import { AUTH_MESSAGES, AUTH_ROLES } from "./Auth.constants.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import {
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_USER,
  EMAIL_PASSWORD,
} from "../../config.js";

class AuthService {
  static async register(userData) {
    try {
      const {
        username,
        password,
        fullName,
        email,
        role = AUTH_ROLES.USER,
      } = userData;

      
      if (!username || !password || !fullName || !email) {
        const error = new Error(AUTH_MESSAGES.MISSING_FIELDS);
        error.status = 400;
        throw error;
      }

      if (!ValidationUtils.isValidUsername(username)) {
        const error = new Error(AUTH_MESSAGES.INVALID_USERNAME);
        error.status = 400;
        throw error;
      }

      if (!ValidationUtils.isValidEmail(email)) {
        const error = new Error(AUTH_MESSAGES.INVALID_EMAIL);
        error.status = 400;
        throw error;
      }

      PasswordUtils.validatePassword(password);

      console.log("Checking if user exists:", { username, email });
      const existingUser = await AuthModel.checkUserExists(username, email);
      console.log("Existing user result:", existingUser);

      if (existingUser) {
        const error = new Error(AUTH_MESSAGES.USER_ALREADY_EXISTS);
        error.status = 409;
        throw error;
      }

      console.log("Hashing password...");
      const hashedPassword = await PasswordUtils.hashPassword(password);

      const userId = ValidationUtils.generateId();
      console.log("Creating user with ID:", userId);

      await AuthModel.createUser({
        id: userId,
        username: ValidationUtils.sanitizeString(username),
        password: hashedPassword,
        fullName: ValidationUtils.sanitizeString(fullName),
        email: email.toLowerCase(),
        role,
      });

      console.log("User created successfully:", { userId, username, email });
      return { userId, username, email, role };
    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  }

  static async login(credentials) {
    const { usernameOrEmail, password } = credentials;

    if (!usernameOrEmail || !password) {
      const error = new Error(AUTH_MESSAGES.MISSING_FIELDS);
      error.status = 400;
      throw error;
    }

    const user = await AuthModel.findUserByUsernameOrEmail(usernameOrEmail);
    if (!user) {
      const error = new Error(AUTH_MESSAGES.INVALID_CREDENTIALS);
      error.status = 401;
      throw error;
    }

    if (user.isBlocked) {
      const error = new Error(AUTH_MESSAGES.USER_BLOCKED);
      error.status = 403;
      throw error;
    }

    await PasswordUtils.comparePasswords(password, user.password);

    const accessToken = JWTUtils.generateAccessToken(
      user.id,
      user.username,
      user.role
    );
    const refreshToken = JWTUtils.generateRefreshToken(
      user.id,
      user.username,
      user.role
    );

    const sessionId = ValidationUtils.generateId();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); 

    await AuthModel.saveRefreshToken({
      id: sessionId,
      userId: user.id,
      refreshToken,
      userAgent: null, 
      ipAddress: null, 
      expiresAt,
    });

    return {
      access: accessToken,
      refresh: refreshToken,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        rating: user.rating,
      },
    };
  }

  static async refresh(refreshToken) {
    if (!refreshToken) {
      const error = new Error(AUTH_MESSAGES.REFRESH_TOKEN_REQUIRED);
      error.status = 401;
      throw error;
    }

    const session = await AuthModel.findSessionByRefreshToken(refreshToken);
    if (!session) {
      const error = new Error(AUTH_MESSAGES.INVALID_TOKEN);
      error.status = 401;
      throw error;
    }

    if (session.isBlocked) {
      const error = new Error(AUTH_MESSAGES.USER_BLOCKED);
      error.status = 403;
      throw error;
    }

    const newAccessToken = JWTUtils.generateAccessToken(
      session.userId,
      session.username,
      session.role
    );
    const newRefreshToken = JWTUtils.generateRefreshToken(
      session.userId,
      session.username,
      session.role
    );

    await AuthModel.deleteSession(refreshToken);

    const sessionId = ValidationUtils.generateId();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await AuthModel.saveRefreshToken({
      id: sessionId,
      userId: session.userId,
      refreshToken: newRefreshToken,
      userAgent: null,
      ipAddress: null,
      expiresAt,
    });

    const user = await AuthModel.findUserById(session.userId);

    return {
      access: newAccessToken,
      refresh: newRefreshToken,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        rating: user.rating,
      },
    };
  }

  static async logout(accessToken) {
    try {
      const payload = JWTUtils.verifyToken(accessToken);
      await AuthModel.deleteAllUserSessions(payload.userId);
    } catch (error) {
      console.warn("Invalid token during logout:", error.message);
    }
  }

  static async requestPasswordReset(email) {
    const user = await AuthModel.findUserByUsernameOrEmail(email);
    if (!user) {
      return { message: AUTH_MESSAGES.PASSWORD_RESET_SENT };
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); 

    await AuthModel.setPasswordResetToken(user.id, resetToken, expiresAt);

    try {
      const transporter = nodemailer.createTransport({
        host: EMAIL_HOST,
        port: EMAIL_PORT,
        secure: EMAIL_PORT == 465, 
        auth: {
          user: EMAIL_USER,
          pass: EMAIL_PASSWORD,
        },
      });

      const resetUrl = `http://localhost:3000/password-reset/${resetToken}`;
      await transporter.sendMail({
        from: `ITchats <${EMAIL_USER}>`,
        to: email,
        subject: "Password Reset for ITchats",
        text: `You requested a password reset. Please follow this link to reset your password: ${resetUrl}\n\nIf you did not request this, simply ignore this email.`,
        html: `<p>You requested a password reset.</p><p><a href="${resetUrl}">Reset Password</a></p><p>If you did not request this, simply ignore this email.</p>`,
      });
      console.log(`Password reset email sent to ${email}`);
    } catch (err) {
      console.error("Error sending email:", err);
    }

    return { resetToken }; 
  }

  static async resetPassword(token, newPassword) {
    if (!token || !newPassword) {
      const error = new Error(AUTH_MESSAGES.MISSING_FIELDS);
      error.status = 400;
      throw error;
    }

    PasswordUtils.validatePassword(newPassword);

    const user = await AuthModel.findUserByResetToken(token);
    if (!user) {
      const error = new Error(AUTH_MESSAGES.INVALID_RESET_TOKEN);
      error.status = 400;
      throw error;
    }

    const hashedPassword = await PasswordUtils.hashPassword(newPassword);
    await AuthModel.updatePassword(user.id, hashedPassword);

    await AuthModel.deleteAllUserSessions(user.id);

    return { message: AUTH_MESSAGES.PASSWORD_RESET_SUCCESS };
  }

  static async cleanupExpiredSessions() {
    await AuthModel.cleanExpiredSessions();
  }
}

export default AuthService;
