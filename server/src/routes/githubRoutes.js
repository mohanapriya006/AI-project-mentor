import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getGitHubWebhookStatus,
  publishAimoReview,
  requireAimoAccess,
  receiveGitHubWebhook,
  reviewAimoEvent,
  testGeminiConnection,
} from "../controllers/githubWebhookController.js";

const router = Router();

router.post("/webhook", receiveGitHubWebhook);
router.get("/status", protect, requireAimoAccess, getGitHubWebhookStatus);
router.post("/diagnostics/gemini", protect, requireAimoAccess, testGeminiConnection);
router.post("/events/:eventId/publish", protect, requireAimoAccess, publishAimoReview);
router.post("/events/:eventId/review", protect, requireAimoAccess, reviewAimoEvent);

export default router;
