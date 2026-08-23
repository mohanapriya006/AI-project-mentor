import { GoogleGenAI } from "@google/genai";
import Project from "../models/Project.js";

const wait = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

const generateWithRetry = async (ai, request, attempts = 3) => {
  let lastError;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await ai.models.generateContent(request);
    } catch (error) {
      lastError = error;

      if (!error.message?.includes("503") || attempt === attempts - 1) {
        throw error;
      }

      await wait((attempt + 1) * 2000);
    }
  }

  throw lastError;
};

export const getChatMessages = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    }).select("title chatMessages");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.status(200).json({
      success: true,
      messages: project.chatMessages || [],
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Could not load chat history.",
    });
  }
};

export const sendChatMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required.",
      });
    }

    const project = await Project.findOne({
      _id: req.params.projectId,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const recentMessages = (project.chatMessages || []).slice(-10);

    const chatHistory = recentMessages
      .map((item) => `${item.role === "user" ? "Student" : "Mentor"}: ${item.content}`)
      .join("\n");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await generateWithRetry(ai, {
      model:
        process.env.GEMINI_ARCHITECTURE_MODEL ||
        process.env.GEMINI_MODEL ||
        "gemini-3.1-flash-lite",
      contents: `
You are Project Mentor AI, a supportive and practical mentor for engineering students.

You must answer specifically using this project context:

Project: ${project.title}
Problem: ${project.problemStatement}
Objectives: ${project.objectives}
Preferences: ${project.techPreferences}
Tech stack: ${JSON.stringify(project.techStackRecommendation || {})}
Architecture: ${JSON.stringify(project.architecture || {})}
Database schema: ${JSON.stringify(project.databaseSchema || {})}
Roadmap: ${JSON.stringify(project.roadmap || [])}

Recent conversation:
${chatHistory || "No prior messages."}

Student's new question:
${message}

Give a clear, accurate, student-friendly response. Do not invent project details.
      `,
      config: {
        temperature: 0.4,
      },
    });

    const assistantMessage = response.text?.trim();

    if (!assistantMessage) {
      throw new Error("Gemini returned an empty reply.");
    }

    project.chatMessages.push(
      {
        role: "user",
        content: message.trim(),
      },
      {
        role: "assistant",
        content: assistantMessage,
      },
    );

    await project.save();

    res.status(200).json({
      success: true,
      messages: project.chatMessages,
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: `Mentor chat could not respond: ${error.message}`,
    });
  }
};