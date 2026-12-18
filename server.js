import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.get("/api/health", (_req, res) => {
  res.json({ configured: Boolean(apiKey), provider: "Google Gemini", model });
});

app.post("/api/analyze", async (req, res) => {
  if (!apiKey) return res.status(503).json({ error: "Gemini is not configured yet. Add GEMINI_API_KEY to the server environment." });
  const { business, sector, issue, description, frequency, impact, baseline, unit } = req.body || {};
  if (typeof description !== "string" || description.trim().length < 20 || description.length > 5000) {
    return res.status(400).json({ error: "Provide a problem description between 20 and 5,000 characters." });
  }
  const input = {
    business: String(business || "Unnamed business").slice(0, 160),
    sector: String(sector || "Unspecified").slice(0, 100),
    issue: String(issue || "Unspecified").slice(0, 120),
    description: description.trim(),
    frequency: String(frequency || "Unspecified").slice(0, 80),
    impact: String(impact || "Unspecified").slice(0, 100),
    baseline: typeof baseline === "number" && Number.isFinite(baseline) ? baseline : null,
    unit: String(unit || "Unspecified").slice(0, 80)
  };

  const responseSchema = {
    type: "OBJECT",
    properties: {
      title: { type: "STRING" },
      priority: { type: "STRING", enum: ["HIGH", "MEDIUM", "LOW"] },
      problem_summary: { type: "STRING" },
      method: { type: "STRING" },
      pilot_duration: { type: "STRING" },
      first_step: { type: "STRING" },
      possible_root_causes: { type: "ARRAY", items: { type: "STRING" } },
      recommended_actions: { type: "ARRAY", items: { type: "STRING" } },
      success_metrics: { type: "STRING" },
      risks_and_assumptions: { type: "ARRAY", items: { type: "STRING" } }
    },
    required: ["title", "priority", "problem_summary", "method", "pilot_duration", "first_step", "possible_root_causes", "recommended_actions", "success_metrics", "risks_and_assumptions"]
  };

  const prompt = `You are LeanPilot AI, a careful operations and continuous-improvement coach for small businesses. Apply Lean, Kaizen, PDCA, SIPOC, process mapping, 5 Whys, basic quality tools, and inventory principles when appropriate. Do not claim a root cause is proven: label causes as hypotheses to investigate. Make recommendations practical for resource-constrained small businesses, including businesses in Zambia. Do not invent financial savings, measurements, or facts. If baseline data is missing, say what to measure first. Recommend a small, safe, reversible pilot. Avoid dangerous, unlawful, or regulated operational instructions. Output concise, concrete, plain-language advice.\n\nCreate an improvement plan using this user-provided context:\n${JSON.stringify(input)}`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema, temperature: 0.3 }
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error:", upstream.status, data?.error?.message || "Unknown error");
      return res.status(502).json({ error: "Gemini could not complete the analysis. Check that your key and free-tier access are active, then try again." });
    }
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    if (!text) return res.status(502).json({ error: "Gemini returned an empty response. Please try again." });
    const plan = JSON.parse(text);
    res.json({ plan });
  } catch (err) {
    console.error("Gemini request failed:", err?.message || err);
    res.status(502).json({ error: "The AI service could not complete the analysis. Please try again shortly." });
  }
});

app.listen(port, () => console.log(`LeanPilot AI running on http://localhost:${port}`));
