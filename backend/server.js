import express from "express";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";
import rateLimit from "express-rate-limit";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// ✅ RATE LIMITER (protects API)
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // max 5 requests per minute
  message: { error: "Too many requests. Please wait a few seconds." },
});

app.use("/api/analyze", limiter);

// ✅ SIMPLE CACHE (prevents duplicate API calls)
const cache = new Map();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  generationConfig: {
    responseMimeType: "application/json",
    temperature: 0.2,
    maxOutputTokens: 2000,
  },
});

const SYSTEM_PROMPT = `You are an expert algorithm pattern recognizer and coding interview coach.

When given ANY coding problem, respond with ONLY this exact JSON structure — no markdown, no backticks, no extra text:

{
  "pattern": "PATTERN_ID",
  "patternName": "Full Pattern Name",
  "algorithm": "Specific algorithm name (e.g. Two Pointer Sliding Window, Dijkstra BFS, 0/1 Knapsack DP)",
  "confidence": "High",
  "explanation": "2-3 sentences explaining WHY this pattern fits. Reference the specific constraints in the problem.",
  "hints": [
    "Concrete step 1 of the approach",
    "Concrete step 2 of the approach",
    "Concrete step 3 of the approach",
    "Concrete step 4 if needed"
  ],
  "signals": ["keyword or phrase from problem text that signals this pattern"],
  "whyNotOthers": [
    { "name": "Pattern Name", "reason": "One sentence why it does not fit" },
    { "name": "Pattern Name", "reason": "One sentence why it does not fit" }
  ],
  "complexity": { "time": "O(?)", "space": "O(?)" },
  "relatedProblems": ["Similar LeetCode problem title", "Another related problem title"]
}

Valid PATTERN_IDs: SLIDING_WINDOW, TWO_POINTERS, BINARY_SEARCH, DYNAMIC_PROGRAMMING, BACKTRACKING, GRAPH_BFS, GRAPH_DFS, GREEDY, HEAP, INTERVALS, HASH_MAP, STACK, LINKED_LIST, TREE_DFS, TREE_BFS, UNION_FIND, TRIE, MATH

Rules:
- hints must be actionable steps, not vague advice
- signals must be exact words or phrases from the user's problem
- confidence must be exactly "High", "Medium", or "Low"
- Respond ONLY with the JSON object, nothing else`;

app.post("/api/analyze", async (req, res) => {
  const { problem } = req.body;

  if (!problem || typeof problem !== "string" || problem.trim().length < 3) {
    return res.status(400).json({ error: "Problem statement too short or missing." });
  }

  if (problem.length > 3000) {
    return res.status(400).json({ error: "Problem too long. Keep it under 3000 characters." });
  }

  // ✅ CHECK CACHE FIRST
  if (cache.has(problem)) {
    console.log("⚡ Cache hit");
    return res.json({ success: true, result: cache.get(problem) });
  }

  try {
    console.log("🚀 API HIT");

    const prompt = `${SYSTEM_PROMPT}\n\nAnalyze this problem:\n\n${problem.trim()}`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    console.log("Gemini raw response:", text);

    let clean = text
      .replace(/```json\s*/gi, "")
      .replace(/```\s*/g, "")
      .trim();

    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1) {
      clean = clean.slice(firstBrace, lastBrace + 1);
    }

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch (parseErr) {
      console.error("JSON parse failed:", parseErr.message);
      return res.status(500).json({ error: "AI returned invalid format. Please try again." });
    }

    // ✅ SAVE TO CACHE
    cache.set(problem, parsed);

    return res.json({ success: true, result: parsed });

  } catch (err) {
    console.error("Gemini error:", err.message);

    if (err.status === 429 || err.message?.toLowerCase().includes("rate")) {
      return res.status(429).json({ error: "Rate limit hit. Wait a few seconds and try again." });
    }

    if (err.message?.includes("API_KEY_INVALID")) {
      return res.status(401).json({ error: "Invalid Gemini API key. Check your .env file." });
    }

    return res.status(500).json({ error: "Analysis failed. Please try again." });
  }
});

app.get("/api/health", (_, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`✅ AlgoPattern backend running on http://localhost:${PORT}`));