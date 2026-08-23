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

      if (
        !error.message?.includes("503") ||
        attempt === attempts - 1
      ) {
        throw error;
      }

      await wait((attempt + 1) * 2000);
    }
  }

  throw lastError;
};

export const generateDatabaseSchema = async (req, res) => {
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

    const response = await generateWithRetry(ai, {
      model:
        process.env.GEMINI_ARCHITECTURE_MODEL ||
        process.env.GEMINI_MODEL ||
        "gemini-3.1-flash-lite",
      contents: `
You are a database architect helping an engineering student.

Design a practical MongoDB schema for this project.

Title: ${project.title}
Problem: ${project.problemStatement}
Objectives: ${project.objectives}
Tech recommendation: ${JSON.stringify(project.techStackRecommendation || {})}

Requirements:
- Use MongoDB collections, not SQL tables.
- Include only collections genuinely needed for this project.
- Include Users and Projects if relevant.
- Give each collection 4 to 8 useful fields.
- Identify required fields and important indexes.
- Explain one-to-many or many-to-many relationships clearly.
- Consider student-scale free-tier MongoDB Atlas deployment.
- Include realistic load risks and simple mitigations.

Return ONLY valid JSON:

{
  "overview": "short explanation",
  "collections": [
    {
      "id": "users",
      "name": "Users",
      "description": "Stores account details",
      "fields": [
        {
          "name": "email",
          "type": "String",
          "required": true,
          "notes": "Unique email address"
        }
      ],
      "indexes": ["email: unique"]
    }
  ],
  "relationships": [
    {
      "source": "users",
      "target": "projects",
      "label": "1:N owns"
    }
  ],
  "loadAnalysis": [
    {
      "collection": "Projects",
      "risk": "Medium",
      "reason": "Large architecture diagrams may increase document size.",
      "mitigation": "Store only required node data and paginate project lists."
    }
  ]
}
      `,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const rawText = response.text?.trim();

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    const schema = JSON.parse(rawText);

    if (!Array.isArray(schema.collections) || !Array.isArray(schema.relationships)) {
      throw new Error("Gemini returned an invalid schema structure.");
    }

    project.databaseSchema = schema;
    await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Database schema generation error:", error);

    res.status(502).json({
      success: false,
      message: `Gemini could not generate the database schema: ${error.message}`,
    });
  }
};