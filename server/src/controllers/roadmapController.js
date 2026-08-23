import { GoogleGenAI } from "@google/genai";
import Project from "../models/Project.js";

export const generateRoadmap = async (req, res) => {
  try {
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

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model:
        process.env.GEMINI_ARCHITECTURE_MODEL ||
        process.env.GEMINI_MODEL ||
        "gemini-3.1-flash-lite",
      contents: `
Create a realistic 8-week development roadmap for this engineering project.

Title: ${project.title}
Problem: ${project.problemStatement}
Objectives: ${project.objectives}
Tech stack: ${JSON.stringify(project.techStackRecommendation || {})}

Start date: ${new Date().toISOString().slice(0, 10)}

Return ONLY JSON:

{
  "milestones": [
    {
      "id": "planning",
      "title": "Project Planning",
      "description": "Finalize requirements and scope.",
      "startDate": "2026-07-16",
      "endDate": "2026-07-20",
      "tasks": ["Task one", "Task two"]
    }
  ]
}

Include 6 to 9 milestones. Use realistic sequential dates.
      `,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const roadmap = JSON.parse(response.text);

    if (!Array.isArray(roadmap.milestones)) {
      throw new Error("Gemini returned an invalid roadmap.");
    }

    project.roadmap = roadmap.milestones;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: `Gemini could not generate the roadmap: ${error.message}`,
    });
  }
};

export const saveRoadmap = async (req, res) => {
  try {
    const { milestones } = req.body;

    if (!Array.isArray(milestones)) {
      return res.status(400).json({
        success: false,
        message: "Milestones must be an array.",
      });
    }

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.projectId,
        owner: req.user._id,
      },
      { roadmap: milestones },
      { new: true },
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Could not save the roadmap.",
    });
  }
};