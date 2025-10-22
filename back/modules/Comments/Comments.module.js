import { Router } from "express";
import CommentsController from "./Comments.controller.js";
import {
  requireAuth,
  optionalAuth,
  requireAdmin,
} from "../../middleware/index.js";

const router = Router();

router.get(
  "/posts/:id/comments",
  optionalAuth,
  CommentsController.getPostComments
);

router.get(
  "/users/:id/comments",
  optionalAuth,
  CommentsController.getUserComments
);

router.get(
  "/comments/stats",
  requireAuth,
  requireAdmin,
  CommentsController.getCommentsStats
);

router.get("/comments/:id", optionalAuth, CommentsController.getCommentById);

router.post(
  "/posts/:id/comments",
  requireAuth,
  CommentsController.createComment
);

router.put("/comments/:id", requireAuth, CommentsController.updateComment);

router.delete("/comments/:id", requireAuth, CommentsController.deleteComment);

router.patch(
  "/comments/:id/status",
  requireAuth,
  requireAdmin,
  CommentsController.updateCommentStatus
);

export default router;
