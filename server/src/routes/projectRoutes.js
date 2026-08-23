


// import { Router } from "express";
// import { protect } from "../middleware/authMiddleware.js";
// import {
//   createProject,
//   getProjectById,
//   getProjects,
//   updateProject,
// } from "../controllers/projectController.js";
// import { generateTechStack } from "../controllers/techStackController.js";
// import { saveArchitecture } from "../controllers/architectureController.js";
// import {
//   generateArchitecture,
//   saveArchitecture,
// } from "../controllers/architectureController.js";

// const router = Router();

// router.use(protect);

// router.route("/").post(createProject).get(getProjects);

// router.post("/:projectId/tech-stack/generate", generateTechStack);

// router.patch("/:projectId/architecture", saveArchitecture);

// router.route("/:projectId").get(getProjectById).patch(updateProject);

// router.post("/:projectId/architecture/generate", generateArchitecture);

// export default router;


import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createProject,
  getProjectById,
  getProjects,
  updateProject,
} from "../controllers/projectController.js";
import { generateTechStack } from "../controllers/techStackController.js";
import {
  generateArchitecture,
  saveArchitecture,
} from "../controllers/architectureController.js";
import { generateDatabaseSchema } from "../controllers/databaseSchemaController.js";
import {
  generateRoadmap,
  saveRoadmap,
} from "../controllers/roadmapController.js";

import {
  getChatMessages,
  sendChatMessage,
} from "../controllers/chatController.js";

import { generateTestingDeployment } from "../controllers/testingDeploymentController.js";

import {
  generateVivaQuestions,
  saveVivaProgress,
} from "../controllers/vivaController.js";

import {
  generateDocumentation,
  saveDocumentation,
} from "../controllers/documentationController.js";

const router = Router();

router.use(protect);

router.route("/").post(createProject).get(getProjects);

router.post("/:projectId/tech-stack/generate", generateTechStack);

router.post("/:projectId/architecture/generate", generateArchitecture);

router.patch("/:projectId/architecture", saveArchitecture);

router.route("/:projectId").get(getProjectById).patch(updateProject);

router.post("/:projectId/database-schema/generate", generateDatabaseSchema);

router.post("/:projectId/roadmap/generate", generateRoadmap);
router.patch("/:projectId/roadmap", saveRoadmap);

router.get("/:projectId/chat", getChatMessages);
router.post("/:projectId/chat", sendChatMessage);

router.post("/:projectId/testing-deployment/generate", generateTestingDeployment);

router.post("/:projectId/viva/generate", generateVivaQuestions);
router.patch("/:projectId/viva", saveVivaProgress);

router.post("/:projectId/documentation/generate", generateDocumentation);
router.patch("/:projectId/documentation", saveDocumentation);

export default router;