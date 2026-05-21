import React, { useState } from "react";
import { PATTERNS } from "../data/patterns";

export default function ResultCard({ result }) {
  const [hintsExpanded, setHintsExpanded] = useState(true);
  const pattern = PATTERNS[result.pattern] || {
    label: result.patternName || result.pattern,
    color: "#00D4FF",
    bg: "rgba(0,212,255,0.08)",
    icon: "◈",
  };

  return (
    <div className="result-card" style={{ "--p-color": pattern.color, "--p-bg": pattern.bg }}>

      {/* ── Header: Pattern Identity ── */}
      <div className="rc-header">
        <div className="rc-pattern-badge">
          <span className="rc-icon">{pattern.icon}</span>
          <div className="rc-pattern-info">
            <div className="rc-pattern-label">Pattern</div>
            <div className="rc-pattern-name">{pattern.label}</div>
          </div>
          <div className={`rc-confidence rc-conf-${result.confidence?.toLowerCase()}`}>
            {result.confidence}
          </div>
        </div>

        <div className="rc-algorithm-row">
          <span className="rc-algo-label">Algorithm</span>
          <span className="rc-algo-value">{result.algorithm}</span>
        </div>

        <div className="rc-complexity-row">
          <div className="rc-complexity-chip">
            <span className="rc-comp-label">Time</span>
            <code className="rc-comp-value">{result.complexity?.time || "O(?)"}</code>
          </div>
          <div className="rc-complexity-chip">
            <span className="rc-comp-label">Space</span>
            <code className="rc-comp-value">{result.complexity?.space || "O(?)"}</code>
          </div>
        </div>
      </div>

      {/* ── Explanation ── */}
      <div className="rc-section">
        <div className="rc-section-label">
          <span className="rc-section-dot" />
          Explanation
        </div>
        <p className="rc-explanation">{result.explanation}</p>
      </div>

      {/* ── Signal Words ── */}
      {result.signals?.length > 0 && (
        <div className="rc-section">
          <div className="rc-section-label">
            <span className="rc-section-dot" />
            Why this problem → this pattern
          </div>
          <div className="rc-signals">
            {result.signals.map((s, i) => (
              <span key={i} className="rc-signal-chip">"{s}"</span>
            ))}
          </div>
        </div>
      )}

      {/* ── Hints / Steps ── */}
      <div className="rc-section">
        <button
          className="rc-section-label rc-hints-toggle"
          onClick={() => setHintsExpanded(!hintsExpanded)}
        >
          <span className="rc-section-dot" />
          Hints
          <span className="rc-hint-count">{result.hints?.length} steps</span>
          <span className="rc-chevron">{hintsExpanded ? "▲" : "▼"}</span>
        </button>

        {hintsExpanded && (
          <ol className="rc-hints-list">
            {result.hints?.map((hint, i) => (
              <li key={i} className="rc-hint-item">
                <span className="rc-hint-num">{i + 1}</span>
                <span className="rc-hint-text">{hint}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* ── Why Not Others ── */}
      {result.whyNotOthers?.length > 0 && (
        <div className="rc-section">
          <div className="rc-section-label">
            <span className="rc-section-dot" />
            Why not other patterns?
          </div>
          <div className="rc-why-not-list">
            {result.whyNotOthers.map((w, i) => (
              <div key={i} className="rc-why-not-row">
                <span className="rc-why-not-name">✗ {w.name}</span>
                <span className="rc-why-not-reason">{w.reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Related Problems ── */}
      {result.relatedProblems?.length > 0 && (
        <div className="rc-section">
          <div className="rc-section-label">
            <span className="rc-section-dot" />
            Related Problems
          </div>
          <div className="rc-related">
            {result.relatedProblems.map((p, i) => (
              <a
                key={i}
                className="rc-related-chip"
                href={`https://leetcode.com/problems/${p.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}/`}
                target="_blank"
                rel="noreferrer"
              >
                {p} ↗
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}