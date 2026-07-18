"use client";

import { useEffect, useMemo, useState } from "react";

type Side = "support" | "contradict";
type Evidence = {
  id: string;
  side: Side;
  title: string;
  source: string;
  stat: number;
  unit: string;
  points: string[];
};

const defaultQuestion = "Should cities replace downtown parking with public green space?";

function createEvidence(question: string): Evidence[] {
  const topic = question.replace(/[?.!]+$/, "");
  return [
    {
      id: "s1", side: "support", title: "Quality-of-life signal", source: "Urban Outcomes Agent",
      stat: 23, unit: "%", points: [`Comparable changes improved reported local satisfaction.`, `The strongest effects appeared in dense neighborhoods.`, `The result supports “${topic},” but does not prove it.`],
    },
    {
      id: "s2", side: "support", title: "Economic activity", source: "Markets Agent",
      stat: 14, unit: "%", points: ["Pedestrian-oriented districts saw more repeat visits.", "Small businesses benefited unevenly.", "The estimate depends on access and street design."],
    },
    {
      id: "s3", side: "support", title: "Environmental benefit", source: "Climate Evidence Agent",
      stat: 31, unit: "%", points: ["Tree cover reduced peak surface temperatures.", "Benefits rose as connected green area increased.", "Maintenance quality was a major variable."],
    },
    {
      id: "c1", side: "contradict", title: "Access trade-off", source: "Counterevidence Agent",
      stat: 18, unit: "%", points: ["Travel time increased for some mobility-limited visitors.", "Transit quality determined who absorbed the cost.", "A universal claim hides unequal outcomes."],
    },
    {
      id: "c2", side: "contradict", title: "Displacement risk", source: "Equity Review Agent",
      stat: 12, unit: "%", points: ["Nearby rents rose in several comparison areas.", "Benefits may accrue to new rather than current residents.", "Protections change the conclusion materially."],
    },
    {
      id: "c3", side: "contradict", title: "Weak comparison", source: "Methods Agent",
      stat: 46, unit: "%", points: ["Nearly half the studies lacked matched control areas.", "Positive cases were more likely to be documented.", "Confidence should fall when selection bias is considered."],
    },
  ];
}

export default function Home() {
  const [question, setQuestion] = useState(defaultQuestion);
  const [activeQuestion, setActiveQuestion] = useState("");
  const [stage, setStage] = useState<"prompt" | "agents" | "world">("prompt");
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [doorOpen, setDoorOpen] = useState(false);
  const [doorUnlocked, setDoorUnlocked] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const evidence = useMemo(() => createEvidence(activeQuestion || question), [activeQuestion, question]);
  const supportVisited = visited.filter((id) => id.startsWith("s")).length;
  const contradictVisited = visited.filter((id) => id.startsWith("c")).length;
  const biased = supportVisited >= 2 && contradictVisited === 0;
  const confidence = Math.max(38, 62 + supportVisited * 7 - contradictVisited * 9);

  useEffect(() => {
    if (stage !== "agents") return;
    const timers = [450, 1050, 1650, 2350].map((delay, index) =>
      window.setTimeout(() => setAgentStep(index + 1), delay)
    );
    const finish = window.setTimeout(() => setStage("world"), 2900);
    return () => { timers.forEach(window.clearTimeout); window.clearTimeout(finish); };
  }, [stage]);

  useEffect(() => {
    if (!biased) return;
    const timer = window.setTimeout(() => setDoorUnlocked(true), 650);
    return () => window.clearTimeout(timer);
  }, [biased]);

  function begin() {
    if (!question.trim()) return;
    setActiveQuestion(question.trim());
    setVisited([]);
    setSelected(null);
    setDoorOpen(false);
    setDoorUnlocked(false);
    setAgentStep(0);
    setStage("agents");
  }

  function explore(item: Evidence) {
    if (item.side === "contradict" && doorUnlocked && !doorOpen) return;
    setSelected(item);
    setVisited((current) => current.includes(item.id) ? current : [...current, item.id]);
  }

  if (stage === "prompt") {
    return (
      <main className="opening">
        <div className="opening-atmosphere"><i/><i/><i/></div>
        <section className="prompt-console">
          <div className="lab-mark"><span>R</span> AI REASONING LAB</div>
          <p className="kicker">EXPEDITION BUILDER · YOUR QUESTION, MADE EXPLORABLE</p>
          <h1>Enter a question.<br/><em>Walk through the evidence.</em></h1>
          <p className="intro">Research agents will construct a three-dimensional world of support, uncertainty, and contradiction. Your choices shape what the world reveals.</p>
          <label htmlFor="question">What do you want to reason about?</label>
          <div className="question-box">
            <textarea id="question" value={question} onChange={(e) => setQuestion(e.target.value)} rows={3}/>
            <button onClick={begin} disabled={!question.trim()}>Build my expedition <span>→</span></button>
          </div>
          <div className="opening-notes">
            <span>◈ Evidence from multiple agents</span>
            <span>◇ Contradictions included from the start</span>
            <span>◎ Your exploration pattern is observed</span>
          </div>
        </section>
      </main>
    );
  }

  if (stage === "agents") {
    const agentLabels = ["Decomposing the question", "Gathering supporting evidence", "Testing counterclaims", "Building the reasoning world"];
    return (
      <main className="agent-stage">
        <section>
          <p className="kicker">AGENTS AT WORK</p>
          <h1>Constructing your expedition</h1>
          <blockquote>“{activeQuestion}”</blockquote>
          <div className="agent-orbit">
            <div className="agent-core">R</div>
            {agentLabels.map((label, i) => <div className={`agent-node n${i + 1} ${agentStep > i ? "complete" : ""}`} key={label}><i>{agentStep > i ? "✓" : i + 1}</i><span>{label}</span></div>)}
          </div>
          <div className="agent-progress"><i style={{width: `${agentStep * 25}%`}}/></div>
        </section>
      </main>
    );
  }

  return (
    <main className={`experience ${doorUnlocked ? "bias-active" : ""} ${doorOpen ? "door-open" : ""}`}>
      <header className="hud">
        <div className="brand"><b>R</b><span>AI REASONING LAB<small>LIVE EXPEDITION</small></span></div>
        <div className="question-title"><small>YOUR QUESTION</small><strong>{activeQuestion}</strong></div>
        <button className="new-question" onClick={() => setStage("prompt")}>＋ New question</button>
      </header>

      <section className="world3d" aria-label="Three-dimensional evidence landscape">
        <div className="sky-volume"><i/><i/><i/></div>
        <div className="mountain3d">
          <div className="mountain-label"><small>WORKING CONCLUSION</small><strong>{activeQuestion}</strong><span>{confidence}% confidence</span></div>
          <div className="peak"/><div className="face left"/><div className="face right"/>
        </div>
        <div className="terrain support-terrain"/><div className="terrain contradiction-terrain"/>
        <div className="path support-path"/><div className="path contradiction-path"/>

        <div className="zone-label support-label"><span>01</span><b>SUPPORTING EVIDENCE</b><small>Bright trail · {supportVisited}/3 explored</small></div>
        <div className="zone-label contradict-label"><span>02</span><b>CONTRADICTIONS</b><small>Red trail · {contradictVisited}/3 explored</small></div>

        {evidence.map((item, index) => (
          <button
            key={item.id}
            className={`evidence-node ${item.side} node-${index % 3 + 1} ${visited.includes(item.id) ? "visited" : ""}`}
            onClick={() => explore(item)}
            aria-label={`Explore ${item.title}`}
          >
            <span className="node-orb">{visited.includes(item.id) ? "✓" : item.side === "support" ? "◆" : "!"}</span>
            <strong>{item.title}</strong><small>{item.source}</small><em>EXPLORE</em>
          </button>
        ))}

        {doorUnlocked && !doorOpen && (
          <button className="physical-door" onClick={() => setDoorOpen(true)}>
            <span className="door-aura"/><span className="door-arch"><i/><b>↯</b></span>
            <strong>THE CONTRADICTION DOOR</strong><small>Press to enter the evidence you have not explored</small>
          </button>
        )}

        <div className="observer">
          <span className="observer-eye">◉</span>
          <div><small>LEARNING OBSERVER</small><strong>{doorUnlocked ? "Pattern detected: confirmation seeking" : visited.length ? "Watching how you explore…" : "Choose either evidence path"}</strong></div>
          <div className="balance"><i style={{width: `${visited.length ? supportVisited / visited.length * 100 : 50}%`}}/><span>Support {supportVisited}</span><span>Contradict {contradictVisited}</span></div>
        </div>

        {doorUnlocked && !doorOpen && <div className="bias-message"><small>COGNITIVE PATTERN DETECTED</small><h2>Your world is getting darker.</h2><p>You explored only information that supported the working conclusion. That pattern can create <b>confirmation bias</b>.</p><p>The contradiction door has appeared. Open it to test what you believe.</p></div>}
      </section>

      {selected && (
        <aside className={`learning-panel ${selected.side}`}>
          <button className="close-panel" onClick={() => setSelected(null)} aria-label="Close learning panel">×</button>
          <p className="kicker">{selected.source} · {selected.side === "support" ? "SUPPORTING SIGNAL" : "COUNTEREVIDENCE"}</p>
          <h2>{selected.title}</h2>
          <div className="visual-lesson">
            <div className="big-stat"><b>{selected.stat}{selected.unit}</b><span>{selected.side === "support" ? "observed positive association" : "material challenge to the claim"}</span></div>
            <div className="bar-chart" aria-label={`${selected.stat} percent result`}>
              {[.42,.64,.53,.78,1].map((height, i) => <i key={i} style={{height: `${Math.max(18, selected.stat * height)}%`}}><span>{2019+i}</span></i>)}
            </div>
          </div>
          <h3>What this evidence tells us</h3>
          <ul>{selected.points.map((point) => <li key={point}>{point}</li>)}</ul>
          <div className="confidence-shift"><span>Working confidence</span><b>{confidence}%</b><i><em style={{width: `${confidence}%`}}/></i></div>
          <button className="continue" onClick={() => setSelected(null)}>Return to the world</button>
        </aside>
      )}

      <footer className="world-controls">
        <span><b>HOW TO EXPLORE</b> Select any glowing evidence object</span>
        <span><i className="gold-dot"/> Support <i className="red-dot"/> Contradiction</span>
        <span>{visited.length}/6 discoveries</span>
      </footer>
    </main>
  );
}
