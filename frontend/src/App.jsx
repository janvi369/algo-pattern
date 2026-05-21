import React, { useState, useRef } from "react";
import ResultCard from "./components/ResultCard";
import { EXAMPLES } from "./data/patterns";
import "./style.css";

export default function App() {
  const [problem, setProblem] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const textareaRef = useRef(null);

  const analyze = async () => {
    const trimmed = problem.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problem: trimmed }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || "Analysis failed. Please try again.");
        return;
      }

      setResult(data.result);

      setTimeout(() => {
        document.querySelector(".result-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch {
      setError("Cannot reach the server. Make sure the backend is running on port 3001.");
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (ex) => {
    setProblem(ex.text);
    setResult(null);
    setError(null);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") analyze();
  };

  return (
    <div className="app">
      <nav className="nav">
        <div className="nav-brand">
          <span className="nav-logo">⟨algo⟩</span>
          <span className="nav-name">Pattern Trainer</span>
        </div>
        <div className="nav-right">
          <span className="nav-badge">GPT-4o</span>
        </div>
      </nav>

      <main className="main">
        <section className="hero">
          <div className="hero-eyebrow">Algorithm Pattern Recognition</div>
          <h1 className="hero-title">
            Paste any problem.<br />
            <span className="hero-accent">Know the pattern instantly.</span>
          </h1>
          <p className="hero-sub">
            Stop guessing. Get the exact pattern, algorithm, step-by-step hints,
            and the reasoning — for any coding problem.
          </p>
        </section>

        <section className="input-section">
          <div className="examples-bar">
            <span className="examples-label">Try:</span>
            {EXAMPLES.map((ex) => (
              <button key={ex.label} className="example-pill" onClick={() => loadExample(ex)}>
                {ex.label}
              </button>
            ))}
          </div>

          <div className="textarea-wrap">
            <textarea
              ref={textareaRef}
              className="problem-input"
              placeholder={`Paste any LeetCode, HackerRank, or interview problem here...\n\nExample:\n"Find the longest substring without repeating characters."\n\nPress ⌘ + Enter to analyze.`}
              value={problem}
              onChange={(e) => { setProblem(e.target.value); setResult(null); setError(null); }}
              onKeyDown={handleKeyDown}
              rows={6}
            />
            <div className="input-footer">
              <span className="char-hint">
                {problem.length > 0 ? `${problem.length} chars · ⌘↵ to analyze` : "Any problem. Any source."}
              </span>
              <button
                className={`analyze-btn ${problem.trim() && !loading ? "btn-ready" : ""}`}
                onClick={analyze}
                disabled={!problem.trim() || loading}
              >
                {loading ? (
                  <><span className="btn-spinner" /> Analyzing...</>
                ) : (
                  <>Identify Pattern →</>
                )}
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="error-banner">
            <span className="error-icon">⚠</span>
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="skeleton-card">
            <div className="skeleton-header">
              <div className="skel skel-icon" />
              <div className="skel-lines">
                <div className="skel skel-title" />
                <div className="skel skel-sub" />
              </div>
            </div>
            <div className="skel skel-body" />
            <div className="skel skel-body short" />
            <div className="skel-hints">
              {[1,2,3,4].map(i => <div key={i} className="skel skel-hint" />)}
            </div>
          </div>
        )}

        {result && !loading && <ResultCard result={result} />}

        {!result && !loading && !error && (
          <div className="pattern-grid-section">
            <div className="pattern-grid-label">All 18 patterns covered</div>
            <div className="pattern-pills">
              {["Sliding Window","Two Pointers","Binary Search","Dynamic Programming",
                "Backtracking","Graph BFS","Graph DFS","Greedy","Heap","Merge Intervals",
                "Hash Map","Stack","Linked List","Tree DFS","Tree BFS","Union Find","Trie","Math"
              ].map((p) => (
                <span key={p} className="pattern-pill">{p}</span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}