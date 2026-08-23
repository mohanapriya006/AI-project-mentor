import { GoogleGenAI } from "@google/genai";
import Project from "../models/Project.js";

export const generateVivaQuestions = async (req, res) => {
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
You are a university project examiner.

Generate viva questions specifically for this engineering project.

Title: ${project.title}
Problem: ${project.problemStatement}
Objectives: ${project.objectives}
Tech stack: ${JSON.stringify(project.techStackRecommendation || {})}
Architecture: ${JSON.stringify(project.architecture || {})}
Database schema: ${JSON.stringify(project.databaseSchema || {})}
Roadmap: ${JSON.stringify(project.roadmap || [])}

Create 12 questions:
- 3 problem/objective questions
- 3 technology choice questions
- 3 architecture/database questions
- 2 testing/deployment questions
- 1 difficult follow-up question

Return ONLY JSON:

{
  "questions": [
    {
      "id": "q1",
      "category": "Architecture",
      "difficulty": "Medium",
      "question": "Question text",
      "answer": "A strong concise answer based on this project",
      "followUp": "A likely follow-up question",
      "practiced": false
    }
  ]
}
      `,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const vivaPreparation = JSON.parse(response.text);

    if (!Array.isArray(vivaPreparation.questions)) {
      throw new Error("Gemini returned invalid viva questions.");
    }

    project.vivaPreparation = vivaPreparation;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: `Could not generate viva questions: ${error.message}`,
    });
  }
};

export const saveVivaProgress = async (req, res) => {
  try {
    const { vivaPreparation } = req.body;

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.projectId,
        owner: req.user._id,
      },
      { vivaPreparation },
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
      message: "Could not save viva progress.",
    });
  }
};