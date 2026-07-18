"use client";

import { useMemo, useState } from "react";

const evidence = [
  {
    id: "quarter",
    label: "Quarterly report",
    text: "Revenue grew 18% year-over-year, led by enterprise subscriptions.",
    kind: "supporting",
  },
  {
    id: "retention",
    label: "Customer data",
    text: "Net revenue retention declined from 112% to 103% over two quarters.",
    kind: "caution",
  },
  {
    id: "market",
    label: "Market note",
    text: "The category is forecast to grow 14% annually through 2028.",
    kind: "supporting",
  },
  {
    id: "memo",
    label: "Internal memo",
    text: "Three of the five largest customers are evaluating competitors.",
    kind: "contradiction",
  },
];

type HistoryItem = {
  id: number;
  label: string;
  confidence: number;
  verdict: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState(
    "Is Northstar likely to be a strong long-term investment?"
  );
  const [active, setActive] = useState(["quarter", "retention", "market"]);
  const [instruction, setInstruction] = useState("Balanced analyst");
  const [history, setHistory] = useState<HistoryItem[]>([
    { id: 1, label: "Baseline", confidence: 78, verdict: "Promising" },
  ]);
  const [running, setRunning] = useState(false);

  const hasContradiction = active.includes("memo");
  const hasQuarter = active.includes("quarter");
  const hasRetention = active.includes("retention");
  const vague = prompt.length < 38 || !/[?]/.test(prompt);

  const result = useMemo(() => {
    let confidence = 46;
    if (hasQuarter) confidence += 17;
    if (active.includes("market")) confidence += 10;
    if (hasRetention) confidence -= 4;
    if (hasContradiction) confidence -= 18;
    if (vague) confidence -= 9;
    if (instruction === "Skeptical reviewer") confidence -= 8;
    if (instruction === "Optimistic strategist") confidence += 6;
    confidence = Math.max(22, Math.min(92, confidence));

    const verdict =
      confidence >= 72
        ? "Promising, with caveats"
        : confidence >= 52
          ? "Uncertain"
          : "Evidence is insufficient";

    return { confidence, verdict };
  }, [
    active,
    hasContradiction,
    hasQuarter,
    hasRetention,
    instruction,
    vague,
  ]);

  function toggleEvidence(id: string) {
    setActive((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id]
    );
  }

  function runExperiment() {
    setRunning(true);
    window.setTimeout(() => {
      setHistory((items) => [
        ...items.slice(-3),
        {
          id: Date.now(),
          label: hasContradiction
            ? "Contradiction added"
            : active.length < 3
              ? "Evidence removed"
              : "Prompt revised",
          confidence: result.confidence,
          verdict: result.verdict,
        },
      ]);
      setRunning(false);
    }, 550);
  }

  return (
    <main>
      <nav className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark" aria-hidden="true">
            ai
          </span>
          <span>Reasoning Lab</span>
        </a>
        <div className="nav-center" aria-label="Experiment progress">
          <span className="nav-step active-step">01 Setup</span>
          <span className="nav-line" />
          <span className="nav-step">02 Observe</span>
          <span className="nav-line" />
          <span className="nav-step">03 Reflect</span>
        </div>
        <button className="ghost-button" type="button">
          About this lab
        </button>
      </nav>

      <section className="intro">
        <div>
          <p className="eyebrow">
            <span className="pulse" /> Experiment 01 · Evidence under pressure
          </p>
          <h1>
            Change the inputs.
            <br />
            <em>Watch the reasoning move.</em>
          </h1>
        </div>
        <p className="intro-copy">
          You’re investigating an AI’s investment conclusion. Modify one
          variable at a time, then observe what changes—and what doesn’t.
        </p>
      </section>

      <section className="lab-grid">
        <div className="workbench">
          <div className="panel-heading">
            <div>
              <span className="panel-number">01</span>
              <h2>Build your experiment</h2>
            </div>
            <span className="status-chip">Unsaved trial</span>
          </div>

          <label className="field-label" htmlFor="prompt">
            Research question
            <span>Try changing the wording or specificity</span>
          </label>
          <div className="prompt-wrap">
            <textarea
              id="prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={3}
            />
            <span className="char-count">{prompt.length} chars</span>
          </div>

          <div className="section-label">
            <span>Evidence tray</span>
            <span>{active.length} of {evidence.length} included</span>
          </div>
          <div className="evidence-list">
            {evidence.map((item, index) => {
              const included = active.includes(item.id);
              return (
                <button
                  className={`evidence-card ${included ? "included" : ""} ${item.kind}`}
                  key={item.id}
                  type="button"
                  onClick={() => toggleEvidence(item.id)}
                  aria-pressed={included}
                >
                  <span className="evidence-index">
                    E{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="evidence-copy">
                    <strong>{item.label}</strong>
                    <span>{item.text}</span>
                  </span>
                  <span className="toggle" aria-hidden="true">
                    <span />
                  </span>
                </button>
              );
            })}
          </div>

          <label className="field-label instruction-label" htmlFor="instruction">
            Model lens
            <span>Change how the evidence is evaluated</span>
          </label>
          <select
            id="instruction"
            value={instruction}
            onChange={(event) => setInstruction(event.target.value)}
          >
            <option>Balanced analyst</option>
            <option>Skeptical reviewer</option>
            <option>Optimistic strategist</option>
          </select>

          <button
            className="run-button"
            type="button"
            onClick={runExperiment}
            disabled={running}
          >
            <span>{running ? "Running experiment…" : "Run experiment"}</span>
            <span className="run-icon">↗</span>
          </button>
        </div>

        <aside className="observation">
          <div className="panel-heading observation-heading">
            <div>
              <span className="panel-number">02</span>
              <h2>Observe the shift</h2>
            </div>
            <span className="live-chip">
              <span className="pulse" /> Live analysis
            </span>
          </div>

          <div className={`result-card ${running ? "is-running" : ""}`}>
            <div className="result-topline">
              <span>Current conclusion</span>
              <span>Run {history.length + 1}</span>
            </div>
            <h3>{result.verdict}</h3>
            <p>
              {hasContradiction
                ? "Growth signals remain, but the new customer-risk evidence makes a confident long-term conclusion difficult."
                : hasQuarter
                  ? "The available evidence supports cautious optimism, though retention creates meaningful downside risk."
                  : "Without direct performance evidence, the market outlook alone cannot support a strong company-level conclusion."}
            </p>
            <div className="confidence-row">
              <div>
                <span>Confidence</span>
                <strong>{result.confidence}%</strong>
              </div>
              <div className="meter">
                <span style={{ width: `${result.confidence}%` }} />
              </div>
            </div>
          </div>

          <div className="why-card">
            <div className="section-label">
              <span>What shaped this result</span>
              <span>Impact</span>
            </div>
            <div className="impact-row">
              <span className="impact-icon positive">+</span>
              <div>
                <strong>
                  {hasQuarter
                    ? "Recent growth strengthened the case"
                    : "A key performance signal is missing"}
                </strong>
                <span>
                  {hasQuarter
                    ? "The quarterly report is the strongest direct evidence."
                    : "The conclusion now relies on indirect market evidence."}
                </span>
              </div>
              <b>{hasQuarter ? "High" : "High"}</b>
            </div>
            <div className="impact-row">
              <span className="impact-icon negative">−</span>
              <div>
                <strong>
                  {hasContradiction
                    ? "New evidence conflicts with the growth story"
                    : "Retention introduces uncertainty"}
                </strong>
                <span>
                  {hasContradiction
                    ? "Customer risk challenges the positive revenue signal."
                    : "Slowing retention may weaken future performance."}
                </span>
              </div>
              <b>{hasContradiction ? "High" : "Med"}</b>
            </div>
            {vague && (
              <div className="impact-row">
                <span className="impact-icon neutral">?</span>
                <div>
                  <strong>The question leaves room for interpretation</strong>
                  <span>Define a time horizon or criteria for “strong.”</span>
                </div>
                <b>Med</b>
              </div>
            )}
          </div>

          <div className="reflection">
            <p className="eyebrow">Lab note</p>
            <blockquote>
              {hasContradiction
                ? "The answer didn’t simply reverse—it became less certain. Why?"
                : "Which single piece of evidence is carrying the most weight?"}
            </blockquote>
            <button type="button" onClick={() => toggleEvidence("memo")}>
              {hasContradiction
                ? "Remove the contradiction"
                : "Introduce a contradiction"}{" "}
              <span>→</span>
            </button>
          </div>
        </aside>
      </section>

      <section className="history-strip">
        <div>
          <p className="eyebrow">Experiment log</p>
          <h2>See how your conclusion evolved.</h2>
        </div>
        <div className="history-items">
          {history.map((item, index) => (
            <div className="history-item" key={item.id}>
              <span>0{index + 1}</span>
              <div>
                <strong>{item.label}</strong>
                <small>{item.verdict}</small>
              </div>
              <b>{item.confidence}%</b>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <span>AI Reasoning Lab</span>
        <p>Build intuition. Question confidence. Experiment freely.</p>
        <span>Prototype · 2026</span>
      </footer>
    </main>
  );
}
