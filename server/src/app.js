import express from "express";
import cors from "cors";
import projectRoutes from "./routes/projectRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import githubRoutes from "./routes/githubRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

// GitHub signs the exact request bytes, so preserve the raw webhook body before JSON parsing.
app.use("/api/github/webhook", express.raw({ type: "application/json", limit: "2mb" }));
app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/github", githubRoutes);

export default app;
