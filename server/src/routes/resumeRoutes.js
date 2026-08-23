import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { analyzeResume } from "../controllers/resumeController.js";

const router = Router();

router.use(protect);
router.post("/analyze", analyzeResume);

export default router;
