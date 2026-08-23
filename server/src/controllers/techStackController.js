import { GoogleGenAI } from "@google/genai";
import Project from "../models/Project.js";

export const generateTechStack = async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured on the server.",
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

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `
You are an expert software mentor helping an engineering student.

Project title: ${project.title}
Problem statement: ${project.problemStatement}
Objectives: ${project.objectives}
Student preferences: ${project.techPreferences || "No stated preferences"}

Recommend a practical, beginner-friendly, free-tier-first technology stack.
Return only valid JSON in exactly this structure:

{
  "overview": "short explanation",
  "recommendedStack": [
    {
      "layer": "Frontend",
      "technology": "React",
      "reason": "why it fits",
      "alternatives": ["alternative 1", "alternative 2"]
    }
  ],
  "freeTierServices": ["service and free-tier use"],
  "architectureNotes": ["note 1", "note 2"],
  "developmentPriorities": ["priority 1", "priority 2"]
}
`;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const recommendation = JSON.parse(response.text);

    project.techStackRecommendation = recommendation;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Tech-stack generation error:", error.message);

    res.status(502).json({
      success: false,
      message: "Could not generate a tech-stack recommendation.",
    });
  }
};