import { GoogleGenAI } from "@google/genai";

const normaliseJson = (text = "") =>
  text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/, "").trim();

export const analyzeResume = async (req, res) => {
  try {
    const { company, role, jobDescription = "", resumeText } = req.body;

    if (!company?.trim() || !role?.trim() || !resumeText?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company, role, and resume text are required.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured on the server.",
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash",
      contents: `You are an expert, fair resume reviewer for early-career technical roles.

Target company: ${company.trim()}
Target role: ${role.trim()}
Job description (may be empty): ${jobDescription.trim() || "Not provided. Infer only broad role requirements; do not claim company-specific requirements."}

Resume:
${resumeText.trim()}

Evaluate only evidence visible in the resume. Do not invent achievements, skills, or company requirements. Give constructive, practical suggestions.
Return only valid JSON in exactly this shape:
{
  "score": 0,
  "summary": "one or two sentence assessment",
  "scoreBreakdown": [
    { "label": "Role alignment", "score": 0, "outOf": 25, "reason": "brief evidence-based reason" },
    { "label": "Skills coverage", "score": 0, "outOf": 25, "reason": "brief evidence-based reason" },
    { "label": "Project impact", "score": 0, "outOf": 25, "reason": "brief evidence-based reason" },
    { "label": "Resume clarity", "score": 0, "outOf": 25, "reason": "brief evidence-based reason" }
  ],
  "strengths": ["specific strength"],
  "missingSkills": [
    { "skill": "skill or evidence gap", "priority": "High", "why": "why it matters for this role", "howToShow": "a realistic way to learn or demonstrate it" }
  ],
  "projectSuggestions": [
    { "title": "project name", "why": "why it improves fit", "features": ["feature"], "skills": ["skill"], "resumeBullet": "truthful template with [placeholders] for actual metrics" }
  ],
  "resumeEdits": ["specific editing recommendation"],
  "nextSteps": ["ordered practical next action"]
}`,
      config: { responseMimeType: "application/json", temperature: 0.25 },
    });

    const analysis = JSON.parse(normaliseJson(response.text));
    analysis.score = Math.max(0, Math.min(100, Number(analysis.score) || 0));

    res.status(200).json({ success: true, analysis });
  } catch (error) {
    console.error("Resume analysis error:", error.message);
    res.status(502).json({
      success: false,
      message: "Could not analyse the resume. Please try again.",
    });
  }
};
