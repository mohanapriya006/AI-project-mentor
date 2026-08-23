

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

      const isUnavailable =
        error.message?.includes("503") ||
        error.message?.includes("UNAVAILABLE");

      if (!isUnavailable || attempt === attempts - 1) {
        throw error;
      }

      await wait((attempt + 1) * 2000);
    }
  }

  throw lastError;
};



export const saveArchitecture = async (req, res) => {
  try {
    const { nodes, edges } = req.body;

    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
      return res.status(400).json({
        success: false,
        message: "Nodes and edges must be valid arrays.",
      });
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.projectId, owner: req.user._id },
      { architecture: { nodes, edges } },
      { new: true },
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    res.status(200).json({ success: true, project });
  } catch {
    res.status(500).json({
      success: false,
      message: "Could not save the architecture.",
    });
  }
};







// export const generateArchitecture = async (req, res) => {
//   try {
//     const project = await Project.findOne({
//       _id: req.params.projectId,
//       owner: req.user._id,
//     });

//     if (!project) {
//       return res.status(404).json({
//         success: false,
//         message: "Project not found.",
//       });
//     }

//     const ai = new GoogleGenAI({
//       apiKey: process.env.GEMINI_API_KEY,
//     });

//     const response = await ai.models.generateContent({
//       model: process.env.GEMINI_MODEL || "gemini-3.5-flash",
//       contents: `
// Create a simple, practical architecture for this student software project.

// Title: ${project.title}
// Problem: ${project.problemStatement}
// Objectives: ${project.objectives}
// Tech recommendation: ${JSON.stringify(project.techStackRecommendation || {})}

// Return only JSON:

// {
//   "components": [
//     {
//       "id": "frontend",
//       "label": "React Frontend",
//       "description": "Student-facing user interface"
//     }
//   ],
//   "connections": [
//     {
//       "source": "frontend",
//       "target": "backend",
//       "label": "HTTPS API"
//     }
//   ]
// }

// Include browser/client, frontend, backend, database, and Gemini only if relevant.
// Use 4 to 7 components.
//       `,
//       config: {
//         responseMimeType: "application/json",
//         temperature: 0.2,
//       },
//     });

//     const generated = JSON.parse(response.text);
//     const components = generated.components || [];
//     const connections = generated.connections || [];

//     const idMap = new Map();

//     const nodes = components.map((component, index) => {
//       const originalId = String(component.id || `component-${index}`);
//       const id = `${originalId.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-${index}`;

//       idMap.set(originalId, id);

//       return {
//         id,
//         type: "architectureNode",
//         position: {
//           x: 80 + (index % 3) * 310,
//           y: 80 + Math.floor(index / 3) * 210,
//         },
//         data: {
//           label: component.label || "Component",
//           description: component.description || "System component",
//         },
//       };
//     });

//     const edges = connections
//       .map((connection, index) => ({
//         id: `edge-${index}`,
//         source: idMap.get(String(connection.source)),
//         target: idMap.get(String(connection.target)),
//         label: connection.label || "",
//         animated: true,
//       }))
//       .filter((edge) => edge.source && edge.target);

//     project.architecture = { nodes, edges };
//     await project.save();

//     res.status(200).json({ success: true, project });
//   } catch (error) {
//     console.error(error.message);

//     res.status(502).json({
//       success: false,
//       message: "Gemini could not generate the architecture.",
//     });
//   }
// };



export const generateArchitecture = async (req, res) => {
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

    // const response = await ai.models.generateContent({
    const response = await generateWithRetry(ai, {

    //   model: process.env.GEMINI_MODEL || "gemini-3.5-flash",
    model:
  process.env.GEMINI_ARCHITECTURE_MODEL ||
  process.env.GEMINI_MODEL ||
  "gemini-3.1-flash-lite",

//       contents: `
// Act as a senior software architect.

// Create a detailed but realistic system architecture for this engineering student project.

// Project title: ${project.title}
// Problem statement: ${project.problemStatement}
// Objectives: ${project.objectives}
// Tech preferences: ${project.techPreferences || "None"}
// Tech-stack recommendation: ${JSON.stringify(project.techStackRecommendation || {})}

// Include 6 to 10 relevant components where appropriate:
// - user/browser or mobile client
// - frontend
// - authentication
// - API/backend
// - database collections/storage
// - Gemini AI integration
// - external services
// - deployment layer

// Every component must have a clear purpose. Connections must show meaningful data flow.

// Return ONLY valid JSON in this exact format:

// {
//   "components": [
//     {
//       "id": "frontend",
//       "label": "React Frontend",
//       "description": "Student dashboard, project forms, React Flow editor, and state management"
//     }
//   ],
//   "connections": [
//     {
//       "source": "frontend",
//       "target": "backend",
//       "label": "HTTPS REST API requests"
//     }
//   ]
// }
//       `,


contents: `
You are a senior solution architect mentoring an engineering student.

Create a detailed, technically sound, but realistic architecture for the following project.

Project title: ${project.title}
Problem statement: ${project.problemStatement}
Objectives: ${project.objectives}
Technology preferences: ${project.techPreferences || "No preferences specified"}
Current technology recommendation: ${JSON.stringify(project.techStackRecommendation || {})}

Important requirements:
- Use only components that genuinely help this specific project.
- Prioritize a student-friendly, free-tier deployable design.
- Show the full user journey: browser/client → frontend → secure API → database/AI/external services.
- Include authentication and authorization where appropriate.
- Include AI processing only where it brings clear value.
- Include data storage and deployment infrastructure where relevant.
- Label each connection with the actual interaction, such as "JWT-authenticated REST request", "stores project context", or "Gemini recommendation request".
- Avoid unnecessary microservices and enterprise complexity.
- Create 8 to 12 components maximum.

Return ONLY valid JSON in this exact structure:

{
  "components": [
    {
      "id": "frontend",
      "label": "React Frontend",
      "layer": "Client",
      "description": "Dashboard, project forms, architecture editor, and authenticated user interface"
    }
  ],
  "connections": [
    {
      "source": "frontend",
      "target": "backend",
      "label": "JWT-authenticated HTTPS REST API"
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

    const generated = JSON.parse(
      rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim(),
    );

    if (!Array.isArray(generated.components) || !Array.isArray(generated.connections)) {
      throw new Error("Gemini returned an invalid architecture structure.");
    }

    const idMap = new Map();

    const nodes = generated.components.map((component, index) => {
      const originalId = String(component.id || `component-${index}`);
      const id = `${originalId.toLowerCase().replace(/[^a-z0-9-]/g, "-")}-${index}`;

      idMap.set(originalId, id);

      return {
        id,
        type: "architectureNode",
        
        position: {
          x: 80 + (index % 3) * 310,
          y: 70 + Math.floor(index / 3) * 200,
        },
        data: {
          label: component.label || "System Component",
           layer: component.layer || "Application",
           
          description: component.description || "Architecture component",
        },
        
      };
    });

 

    const edges = generated.connections
      .map((connection, index) => ({
        id: `edge-${index}`,
        source: idMap.get(String(connection.source)),
        target: idMap.get(String(connection.target)),
        label: connection.label || "",
        
        animated: true,
      }))
      .filter((edge) => edge.source && edge.target);

    project.architecture = { nodes, edges };
    await project.save();

    res.status(200).json({ success: true, project });
  } catch (error) {
    console.error("Architecture generation error:", error);

    res.status(502).json({
      success: false,
      message: `Gemini could not generate the architecture: ${error.message}`,
    });
  }
};