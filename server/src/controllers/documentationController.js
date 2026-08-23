import { GoogleGenAI } from "@google/genai";
import Project from "../models/Project.js";

export const generateDocumentation = async (req, res) => {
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
Create a concise, university-style Software Requirements Specification draft.

Project title: ${project.title}
Problem: ${project.problemStatement}
Objectives: ${project.objectives}
Tech stack: ${JSON.stringify(project.techStackRecommendation || {})}
Architecture: ${JSON.stringify(project.architecture || {})}
Database schema: ${JSON.stringify(project.databaseSchema || {})}

Return ONLY JSON:

{
  "sections": [
    {
      "id": "introduction",
      "title": "1. Introduction",
      "content": "Well-written documentation content."
    }
  ]
}

Create these sections:
1. Introduction
2. Problem Statement
3. Objectives
4. Scope
5. Technology Stack
6. System Architecture
7. Database Design
8. Functional Requirements
9. Non-Functional Requirements
10. Testing and Deployment
11. Future Enhancements
      `,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const documentation = JSON.parse(response.text);

    if (!Array.isArray(documentation.sections)) {
      throw new Error("Gemini returned invalid documentation.");
    }

    project.documentation = documentation;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: `Could not generate documentation: ${error.message}`,
    });
  }
};

export const saveDocumentation = async (req, res) => {
  try {
    const { documentation } = req.body;

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.projectId,
        owner: req.user._id,
      },
      { documentation },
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
      message: "Could not save documentation.",
    });
  }
};