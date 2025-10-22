import { Router } from "express";
import AuthService from "./Auth.service.js";
import { JWTUtils } from "../../utils/index.js";
import { requireAuth, requireRefreshToken } from "../../middleware/index.js";
import { AUTH_MESSAGES } from "./Auth.constants.js";

const router = Router();

router.post("/auth/register", async (req, res) => {
  try {
    console.log("📝 Registration attempt:", {
      username: req.body.username,
      email: req.body.email,
    });

    const userData = await AuthService.register(req.body);

    console.log("✅ Registration successful:", {
      userId: userData.userId,
      username: userData.username,
    });

    return res.status(201).json({
      message: AUTH_MESSAGES.USER_REGISTERED,
      user: userData,
    });
  } catch (error) {
    console.error("❌ Registration failed:", error.message);
    res = JWTUtils.clearHttpOnlyCookie(res);
    return res.status(error.status || 400).json({
      message: error.message,
    });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    console.log("🔐 Login attempt:", {
      usernameOrEmail: req.body.usernameOrEmail,
    });

    const { access, refresh, user } = await AuthService.login(req.body);
    res = JWTUtils.generateHttpOnlyCookie(res, access, refresh);

    console.log("✅ Login successful:", {
      userId: user.id,
      username: user.username,
    });

    return res.json({
      message: AUTH_MESSAGES.USER_LOGGED_IN,
      user,
      accessToken: access, 
    });
  } catch (error) {
    console.error("❌ Login failed:", error.message);
    res = JWTUtils.clearHttpOnlyCookie(res);
    return res.status(error.status || 401).json({
      message: error.message,
    });
  }
});

router.post("/auth/refresh", requireRefreshToken, async (req, res) => {
  try {
    const { access, refresh, user } = await AuthService.refresh(
      req.refreshToken
    );
    res = JWTUtils.generateHttpOnlyCookie(res, access, refresh);

    return res.json({
      message: AUTH_MESSAGES.TOKEN_REFRESHED,
      user,
    });
  } catch (error) {
    res = JWTUtils.clearHttpOnlyCookie(res);
    return res.status(error.status || 401).json({
      message: error.message,
    });
  }
});

router.post("/auth/logout", requireAuth, async (req, res) => {
  try {
    console.log("🚪 Logout attempt:", {
      userId: req.user.userId,
      username: req.user.username,
    });

    await AuthService.logout(req.accessToken);
    res = JWTUtils.clearHttpOnlyCookie(res);

    console.log("✅ Logout successful:", {
      userId: req.user.userId,
    });

    return res.json({
      message: AUTH_MESSAGES.USER_LOGGED_OUT,
    });
  } catch (error) {
    console.error("❌ Logout failed:", error.message);
    res = JWTUtils.clearHttpOnlyCookie(res);
    return res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/auth/password-reset", async (req, res) => {
  try {
    const { email } = req.body;
    const result = await AuthService.requestPasswordReset(email);

    return res.json({
      message: AUTH_MESSAGES.PASSWORD_RESET_SENT,
      ...(process.env.NODE_ENV !== "production" && result), 
    });
  } catch (error) {
    return res.status(error.status || 400).json({
      message: error.message,
    });
  }
});

router.post("/auth/password-reset/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    await AuthService.resetPassword(token, newPassword);

    return res.json({
      message: AUTH_MESSAGES.PASSWORD_RESET_SUCCESS,
    });
  } catch (error) {
    return res.status(error.status || 400).json({
      message: error.message,
    });
  }
});

router.get("/auth/me", requireAuth, async (req, res) => {
  try {
    return res.json({
      user: {
        id: req.user.userId,
        username: req.user.username,
        role: req.user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

router.post("/auth/cleanup-sessions", requireAuth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        message: AUTH_MESSAGES.FORBIDDEN,
      });
    }

    await AuthService.cleanupExpiredSessions();

    return res.json({
      message: "Expired sessions cleaned up successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
});

export default router;
