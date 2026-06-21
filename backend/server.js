import express from "express";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  generationConfig: {
    responseMimeType: "application/json",
    temperature: 0.2,
    maxOutputTokens: 8192,
  },
});

const SYSTEM_PROMPT = `You are an expert algorithm pattern recognizer and coding interview coach.

When given ANY coding problem, respond with ONLY this exact JSON structure — no markdown, no backticks, no extra text:

{
  "pattern": "PATTERN_ID",
  "patternName": "Full Pattern Name",
  "algorithm": "Specific algorithm name",
  "confidence": "High",
  "explanation": "2-3 sentences explaining WHY this pattern fits.",
  "hints": [
    "Step 1",
    "Step 2",
    "Step 3",
    "Step 4"
  ],
  "signals": ["keyword from problem"],
  "whyNotOthers": [
    { "name": "Pattern Name", "reason": "One sentence why it does not fit" },
    { "name": "Pattern Name", "reason": "One sentence why it does not fit" }
  ],
  "complexity": { "time": "O(?)", "space": "O(?)" },
  
}

Valid PATTERN_IDs: SLIDING_WINDOW, TWO_POINTERS, BINARY_SEARCH, DYNAMIC_PROGRAMMING, BACKTRACKING, GRAPH_BFS, GRAPH_DFS, GREEDY, HEAP, INTERVALS, HASH_MAP, STACK, LINKED_LIST, TREE_DFS, TREE_BFS, UNION_FIND, TRIE, MATH

Rules:
- Keep hints SHORT — one sentence each
- Keep whyNotOthers to exactly 2 items
- signals must be exact words from the problem
- confidence must be exactly High, Medium, or Low
- Respond ONLY with the JSON object`;

function repairJSON(str) {
  let fixed = str.trim();
  const openBraces = (fixed.match(/{/g) || []).length;
  const closeBraces = (fixed.match(/}/g) || []).length;
  const openBrackets = (fixed.match(/\[/g) || []).length;
  const closeBrackets = (fixed.match(/\]/g) || []).length;
  fixed = fixed.replace(/,\s*$/, "");
  const quoteCount = (fixed.match(/"/g) || []).length;
  if (quoteCount % 2 !== 0) fixed += '"';
  for (let i = 0; i < openBrackets - closeBrackets; i++) fixed += "]";
  for (let i = 0; i < openBraces - closeBraces; i++) fixed += "}";
  return fixed;
}

app.post("/api/analyze", async (req, res) => {
  const { problem } = req.body;

  if (!problem || typeof problem !== "string" || problem.trim().length < 3) {
    return res.status(400).json({ error: "Problem statement too short or missing." });
  }
  if (problem.length > 3000) {
    return res.status(400).json({ error: "Problem too long. Keep it under 3000 characters." });
  }

  try {
    const prompt = `${SYSTEM_PROMPT}\n\nAnalyze this problem:\n\n${problem.trim()}`;
    const result = await Promise.race([
      model.generateContent(prompt),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timed out")), 30000)
      ),
    ]);

    const text = result.response.text();
    console.log("Gemini raw response:", text);

    let clean = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");

    if (firstBrace !== -1 && lastBrace !== -1) {
      clean = clean.slice(firstBrace, lastBrace + 1);
    } else if (firstBrace !== -1) {
      clean = repairJSON(clean.slice(firstBrace));
    }

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch {
      try {
        const repaired = repairJSON(clean);
        parsed = JSON.parse(repaired);
      } catch (finalErr) {
        console.error("JSON parse failed after repair:", finalErr.message);
        return res.status(500).json({ error: "AI returned invalid format. Please try again." });
      }
    }

    return res.json({ success: true, result: parsed });
  } catch (err) {
    console.error("Gemini error:", err.message);
    if (err.message?.includes("API_KEY_INVALID")) return res.status(401).json({ error: "Invalid Gemini API key." });
    if (err.message?.includes("RATE_LIMIT") || err.message?.includes("429")) return res.status(429).json({ error: "Free tier limit: wait 60 seconds and try again." });
    if (err.message?.includes("timed out")) return res.status(504).json({ error: "Request timed out. Please try again." });
    return res.status(500).json({ error: "Analysis failed. Please try again." });
  }
});

app.get("/api/health", (_, res) => res.json({ ok: true }));
app.listen(PORT, () => console.log(`✅ AlgoPattern backend running on http://localhost:${PORT}`));