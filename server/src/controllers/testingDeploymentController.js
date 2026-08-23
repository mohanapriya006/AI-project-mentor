import { GoogleGenAI } from "@google/genai";
import Project from "../models/Project.js";

export const generateTestingDeployment = async (req, res) => {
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
You are a QA and deployment mentor for an engineering student.

Create a practical free-tier testing and deployment plan.

Project: ${project.title}
Problem: ${project.problemStatement}
Tech stack: ${JSON.stringify(project.techStackRecommendation || {})}
Architecture: ${JSON.stringify(project.architecture || {})}
Database schema: ${JSON.stringify(project.databaseSchema || {})}

Use:
- Vercel free tier for React frontend
- Render free tier for Node.js backend
- MongoDB Atlas free tier for database
- GitHub for source control

Return ONLY JSON:

{
  "testingStrategy": [
    {
      "category": "Frontend",
      "tests": ["Test example", "Another test example"]
    }
  ],
  "deploymentSteps": [
    {
      "service": "Vercel",
      "purpose": "Frontend hosting",
      "steps": ["Step one", "Step two"]
    }
  ],
  "environmentVariables": [
    {
      "name": "MONGODB_URI",
      "where": "Render backend",
      "note": "MongoDB connection string"
    }
  ],
  "finalChecklist": ["Checklist item one", "Checklist item two"]
}
      `,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const plan = JSON.parse(response.text);

    project.testingDeployment = plan;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: `Could not create the testing plan: ${error.message}`,
    });
  }
};