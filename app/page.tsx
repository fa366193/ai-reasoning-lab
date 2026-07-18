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
type Iteration = {
  run: number;
  evidenceIds: string[];
  confidence: number;
  conclusion: string;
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

function conclusionFor(question: string, support: number, contradict: number, confidence: number) {
  const topic = question.replace(/[?.!]+$/, "");
  if (support >= contradict + 2) return `The available evidence leans toward “yes” on whether ${topic.toLowerCase()}, with ${confidence}% confidence—but the conclusion is unusually dependent on supportive inputs.`;
  if (contradict >= support + 2) return `The available evidence advises against a confident “yes” on whether ${topic.toLowerCase()}. Material counterevidence lowers confidence to ${confidence}%.`;
  return `The evidence supports a conditional answer on whether ${topic.toLowerCase()}. Benefits appear plausible, but trade-offs keep confidence at ${confidence}%.`;
}

export default function Home() {
  const [question, setQuestion] = useState(defaultQuestion);
  const [activeQuestion, setActiveQuestion] = useState("");
  const [stage, setStage] = useState<"prompt" | "agents" | "world" | "evidenceLab" | "conclusions">("prompt");
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [doorOpen, setDoorOpen] = useState(false);
  const [doorUnlocked, setDoorUnlocked] = useState(false);
  const [agentStep, setAgentStep] = useState(0);
  const [enabledEvidence, setEnabledEvidence] = useState<string[]>([]);
  const [run, setRun] = useState(1);
  const [firstConfidence, setFirstConfidence] = useState(62);
  const [iterations, setIterations] = useState<Iteration[]>([]);
  const evidence = useMemo(() => createEvidence(activeQuestion || question), [activeQuestion, question]);
  const supportVisited = visited.filter((id) => id.startsWith("s")).length;
  const contradictVisited = visited.filter((id) => id.startsWith("c")).length;
  const biased = supportVisited >= 2 && contradictVisited === 0;
  const availableEvidence = run === 1 ? evidence : evidence.filter((item) => enabledEvidence.includes(item.id));
  const availableSupport = availableEvidence.filter((item) => item.side === "support").length;
  const availableContradict = availableEvidence.filter((item) => item.side === "contradict").length;
  const confidence = run === 1
    ? Math.max(38, 62 + supportVisited * 7 - contradictVisited * 9)
    : Math.max(22, Math.min(91, 50 + availableSupport * 11 - availableContradict * 9));
  const learningComplete = run === 1 && visited.length >= 4 && supportVisited > 0 && contradictVisited > 0 && !selected;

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
    setRun(1);
    setEnabledEvidence([]);
    setIterations([]);
    setStage("agents");
  }

  function explore(item: Evidence) {
    if (item.side === "contradict" && doorUnlocked && !doorOpen) return;
    setSelected(item);
    setVisited((current) => current.includes(item.id) ? current : [...current, item.id]);
  }

  function enterEvidenceLab() {
    setFirstConfidence(confidence);
    setEnabledEvidence(evidence.map((item) => item.id));
    if (iterations.length === 0) {
      setIterations([{
        run: 1,
        evidenceIds: evidence.map((item) => item.id),
        confidence,
        conclusion: conclusionFor(activeQuestion, 3, 3, confidence),
      }]);
    }
    setStage("evidenceLab");
  }

  function toggleEvidence(id: string) {
    setEnabledEvidence((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function rerun() {
    const nextRun = iterations.length + 1;
    const chosenSupport = evidence.filter((item) => item.side === "support" && enabledEvidence.includes(item.id)).length;
    const chosenContradict = evidence.filter((item) => item.side === "contradict" && enabledEvidence.includes(item.id)).length;
    const nextConfidence = Math.max(22, Math.min(91, 50 + chosenSupport * 11 - chosenContradict * 9));
    setIterations((current) => [...current, {
      run: nextRun,
      evidenceIds: [...enabledEvidence],
      confidence: nextConfidence,
      conclusion: conclusionFor(activeQuestion, chosenSupport, chosenContradict, nextConfidence),
    }]);
    setRun(nextRun);
    setVisited([]);
    setSelected(null);
    setDoorOpen(true);
    setDoorUnlocked(false);
    setAgentStep(0);
    setStage("agents");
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
    const agentLabels = run === 1
      ? ["Decomposing the question", "Gathering supporting evidence", "Testing counterclaims", "Building the reasoning world"]
      : ["Reading your evidence choices", "Removing excluded information", "Recalculating the conclusion", "Rebuilding the reasoning world"];
    return (
      <main className="agent-stage">
        <section>
          <p className="kicker">{run === 1 ? "AGENTS AT WORK" : `REASONING RUN ${String(run).padStart(2, "0")}`}</p>
          <h1>{run === 1 ? "Constructing your expedition" : "Rebuilding from your choices"}</h1>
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

  if (stage === "evidenceLab") {
    const chosenSupport = evidence.filter((item) => item.side === "support" && enabledEvidence.includes(item.id)).length;
    const chosenContradict = evidence.filter((item) => item.side === "contradict" && enabledEvidence.includes(item.id)).length;
    const projected = Math.max(22, Math.min(91, 50 + chosenSupport * 11 - chosenContradict * 9));
    return (
      <main className="evidence-lab">
        <header className="lab-header">
          <div className="brand"><b>R</b><span>AI REASONING LAB<small>INSIDE THE AGENT</small></span></div>
          <div className="question-title"><small>SAME QUESTION · NEW CONTROL</small><strong>{activeQuestion}</strong></div>
          <div className="lab-actions"><button onClick={() => setStage("conclusions")} disabled={!iterations.length}>◎ Conclusions</button><button onClick={() => setStage("prompt")}>＋ New question</button></div>
        </header>
        <section className="lab-intro">
          <p className="kicker">ACT II · THE EVIDENCE ROOM</p>
          <h1>Now you choose<br/><em>what the agent knows.</em></h1>
          <p>Your first world was built from all six signals. Turn sources on or off, then rerun the same question and watch the reasoning landscape transform.</p>
        </section>
        <section className="evidence-workbench">
          <div className="evidence-column support-column">
            <div className="column-title"><span>SUPPORT</span><b>{chosenSupport}/3 included</b></div>
            {evidence.filter((item) => item.side === "support").map((item) => {
              const on = enabledEvidence.includes(item.id);
              return <button key={item.id} className={`source-card ${on ? "included" : "excluded"}`} onClick={() => toggleEvidence(item.id)} aria-pressed={on}>
                <span className="source-switch"><i/>{on ? "INCLUDED" : "REMOVED"}</span>
                <strong>{item.title}</strong><small>{item.source}</small>
                <div className="source-mini"><b>{item.stat}{item.unit}</b><span>{item.points[0]}</span></div>
              </button>;
            })}
          </div>
          <div className="reasoning-spine">
            <span className="agent-lens">R</span>
            <small>AGENT CONTEXT</small>
            <strong>{enabledEvidence.length}<br/><em>signals</em></strong>
            <i/>
            <div className="projected-confidence"><span>Projected confidence</span><b>{projected}%</b><em><i style={{width:`${projected}%`}}/></em></div>
          </div>
          <div className="evidence-column contradiction-column">
            <div className="column-title"><span>CONTRADICT</span><b>{chosenContradict}/3 included</b></div>
            {evidence.filter((item) => item.side === "contradict").map((item) => {
              const on = enabledEvidence.includes(item.id);
              return <button key={item.id} className={`source-card ${on ? "included" : "excluded"}`} onClick={() => toggleEvidence(item.id)} aria-pressed={on}>
                <span className="source-switch"><i/>{on ? "INCLUDED" : "REMOVED"}</span>
                <strong>{item.title}</strong><small>{item.source}</small>
                <div className="source-mini"><b>{item.stat}{item.unit}</b><span>{item.points[0]}</span></div>
              </button>;
            })}
          </div>
        </section>
        <footer className="rerun-bar">
          <div><small>WHAT YOU ARE TESTING</small><strong>How does changing the agent’s evidence change its apparent reasoning?</strong></div>
          <div className="rerun-actions"><button className="history-button" onClick={() => setStage("conclusions")}>View reasoning history</button><button onClick={rerun} disabled={enabledEvidence.length === 0}>Rerun this question <span>→</span></button></div>
        </footer>
      </main>
    );
  }

  if (stage === "conclusions") {
    const maxConfidence = Math.max(...iterations.map((item) => item.confidence), 1);
    return (
      <main className="conclusion-room">
        <header className="lab-header">
          <div className="brand"><b>R</b><span>AI REASONING LAB<small>REASONING HISTORY</small></span></div>
          <div className="question-title"><small>QUESTION UNDER INVESTIGATION</small><strong>{activeQuestion}</strong></div>
          <div className="lab-actions"><button onClick={() => setStage("evidenceLab")}>◈ Evidence room</button><button onClick={() => setStage("prompt")}>＋ New question</button></div>
        </header>
        <section className="history-intro">
          <p className="kicker">FINAL WINDOW · EVERY ITERATION</p>
          <h1>Same question.<br/><em>Different evidence, different reasoning.</em></h1>
          <p>Each column is a world you created. Follow the line to see how the agent’s confidence and conclusion moved when information entered or left its context.</p>
        </section>
        <section className="iteration-map">
          <div className="confidence-axis"><span>90%</span><span>70%</span><span>50%</span><span>30%</span></div>
          <div className="iteration-track">
            {iterations.map((iteration, index) => {
              const included = evidence.filter((item) => iteration.evidenceIds.includes(item.id));
              const excluded = evidence.filter((item) => !iteration.evidenceIds.includes(item.id));
              const supports = included.filter((item) => item.side === "support").length;
              const contradictions = included.filter((item) => item.side === "contradict").length;
              return (
                <article className="iteration" key={`${iteration.run}-${index}`}>
                  <div className="iteration-marker" style={{bottom:`${Math.max(8, iteration.confidence / maxConfidence * 72)}%`}}>
                    <i/><b>{iteration.confidence}%</b>
                  </div>
                  <div className="iteration-card">
                    <div className="iteration-heading"><small>ITERATION {String(iteration.run).padStart(2,"0")}</small><span>{iteration.evidenceIds.length}/6 signals</span></div>
                    <h2>{iteration.run === 1 ? "Agent’s original world" : `Your evidence world ${iteration.run - 1}`}</h2>
                    <p className="agent-conclusion">{iteration.conclusion}</p>
                    <div className="evidence-balance"><i style={{width:`${iteration.evidenceIds.length ? supports / iteration.evidenceIds.length * 100 : 50}%`}}/><span>{supports} support</span><span>{contradictions} contradict</span></div>
                    <div className="context-list">
                      <h3>Agent context</h3>
                      {included.map((item) => <span className={item.side} key={item.id}>＋ {item.title}</span>)}
                      {excluded.map((item) => <span className="removed" key={item.id}>− {item.title}</span>)}
                    </div>
                    {index > 0 && <div className="reason-shift"><small>WHY IT CHANGED</small><p>{iteration.confidence > iterations[index-1].confidence ? "This run excluded proportionally more contradiction, so the agent encountered less resistance to the claim." : iteration.confidence < iterations[index-1].confidence ? "This run gave counterevidence more influence, weakening the path toward a confident yes." : "The evidence balance changed, but its positive and negative influence remained evenly matched."}</p></div>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <footer className="history-footer">
          <div><small>THE INTUITION</small><strong>The agent did not “change its mind.” You changed the world it could see.</strong></div>
          <div><button onClick={() => setStage("evidenceLab")}>Change evidence again</button><button className="primary-history" onClick={() => setStage("world")}>Return to latest world →</button></div>
        </footer>
      </main>
    );
  }

  return (
    <main className={`experience ${doorUnlocked ? "bias-active" : ""} ${doorOpen ? "door-open" : ""}`}>
      <header className="hud">
        <div className="brand"><b>R</b><span>AI REASONING LAB<small>LIVE EXPEDITION</small></span></div>
        <div className="question-title"><small>YOUR QUESTION</small><strong>{activeQuestion}</strong></div>
        <div className="lab-actions">{run > 1 && <button onClick={() => setStage("evidenceLab")}>◈ Evidence</button>} {iterations.length > 0 && <button onClick={() => setStage("conclusions")}>◎ Conclusions</button>}<button onClick={() => setStage("prompt")}>＋ New question</button></div>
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

        {availableEvidence.map((item) => {
          const index = evidence.findIndex((entry) => entry.id === item.id);
          return (
          <button
            key={item.id}
            className={`evidence-node ${item.side} node-${index % 3 + 1} ${visited.includes(item.id) ? "visited" : ""}`}
            onClick={() => explore(item)}
            aria-label={`Explore ${item.title}`}
          >
            <span className="node-orb">{visited.includes(item.id) ? "✓" : item.side === "support" ? "◆" : "!"}</span>
            <strong>{item.title}</strong><small>{item.source}</small><em>EXPLORE</em>
          </button>
        )})}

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

        {learningComplete && (
          <div className="completion-prompt">
            <small>EXPEDITION 01 COMPLETE</small>
            <h2>You explored both sides.<br/>Now step inside the agent.</h2>
            <p>Rerun the same question—but this time, choose exactly which evidence the agent is allowed to use.</p>
            <button onClick={enterEvidenceLab}>Enter the evidence room <span>→</span></button>
          </div>
        )}
        {run === 2 && (
          <div className="rerun-comparison">
            <small>REASONING RUN {String(run).padStart(2, "0")}</small>
            <span>Original world <b>{firstConfidence}%</b></span><i>→</i><span>Your world <b>{confidence}%</b></span>
            <p>{confidence > firstConfidence ? "Removing counterevidence made the conclusion appear more certain." : confidence < firstConfidence ? "The evidence you kept made the conclusion less certain." : "Different evidence can still produce the same confidence—with different reasons."}</p>
            <div className="comparison-actions"><button onClick={() => setStage("evidenceLab")}>Adjust evidence again</button><button onClick={() => setStage("conclusions")}>View every conclusion</button></div>
          </div>
        )}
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
        <span>{visited.length}/{availableEvidence.length} discoveries</span>
      </footer>
    </main>
  );
}
