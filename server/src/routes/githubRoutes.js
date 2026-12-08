import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getGitHubWebhookStatus,
  requireAimoAccess,
  receiveGitHubWebhook,
} from "../controllers/githubWebhookController.js";

const router = Router();

router.post("/webhook", receiveGitHubWebhook);
router.get("/status", protect, requireAimoAccess, getGitHubWebhookStatus);

export default router;
