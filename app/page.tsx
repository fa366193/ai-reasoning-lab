"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Discovery = "growth" | "market" | "momentum";

const ideas: Array<{
  id: Discovery;
  x: number;
  label: string;
  thought: string;
}> = [
  {
    id: "growth",
    x: 26,
    label: "Revenue grew 18%",
    thought: "This supports the idea that Northstar is a strong investment.",
  },
  {
    id: "market",
    x: 48,
    label: "Market expanding",
    thought: "Another signal that points in the same direction.",
  },
  {
    id: "momentum",
    x: 68,
    label: "Enterprise momentum",
    thought: "The path ahead is starting to feel certain.",
  },
];

export default function Home() {
  const [playerX, setPlayerX] = useState(12);
  const [discovered, setDiscovered] = useState<Discovery[]>([]);
  const [message, setMessage] = useState(
    "Follow the lights. Gather evidence about the idea ahead."
  );
  const [phase, setPhase] = useState<"explore" | "bias" | "contradiction">(
    "explore"
  );
  const [doorOpen, setDoorOpen] = useState(false);
  const [bridgeBroken, setBridgeBroken] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [started, setStarted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const moveTimer = useRef<ReturnType<typeof window.setInterval> | null>(null);

  const move = useCallback(
    (direction: -1 | 1) => {
      if (!started || doorOpen) return;
      setPlayerX((current) => {
        const limit = phase === "contradiction" ? 91 : 78;
        return Math.max(7, Math.min(limit, current + direction * 2.2));
      });
    },
    [doorOpen, phase, started]
  );

  const discoverIdea = useCallback((id: Discovery) => {
    const idea = ideas.find((item) => item.id === id);
    if (!idea) return;
    setDiscovered((current) => {
      if (current.includes(id)) {
        setMessage(idea.thought);
        return current;
      }
      const next = [...current, id];
      setMessage(idea.thought);
      if (next.length === 3) {
        window.setTimeout(() => {
          setPhase("bias");
          setMessage(
            "Something changed. You explored only evidence that agreed with you."
          );
        }, 800);
      }
      return next;
    });
  }, []);

  const inspectNearby = useCallback(() => {
    if (phase === "bias") {
      setMessage("The door is waiting. It leads toward evidence you avoided.");
      return;
    }
    if (phase === "contradiction") {
      setBridgeBroken(true);
      setMessage(
        "Contradiction discovered: three major customers may leave. Your path to certainty can no longer stay intact."
      );
      return;
    }
    const nearest = ideas.find((idea) => Math.abs(idea.x - playerX) < 7);
    if (!nearest) {
      setMessage("Move closer to a glowing idea, then press E to examine it.");
      return;
    }
    discoverIdea(nearest.id);
  }, [discoverIdea, phase, playerX]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (
        ["ArrowLeft", "ArrowRight", "a", "A", "d", "D", "e", "E"].includes(
          event.key
        )
      ) {
        event.preventDefault();
      }
      if (event.repeat) return;
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        move(-1);
        moveTimer.current = window.setInterval(() => move(-1), 70);
      }
      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        move(1);
        moveTimer.current = window.setInterval(() => move(1), 70);
      }
      if (event.key.toLowerCase() === "e") inspectNearby();
    };
    const keyUp = () => {
      if (moveTimer.current) window.clearInterval(moveTimer.current);
      moveTimer.current = null;
    };
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      if (moveTimer.current) window.clearInterval(moveTimer.current);
    };
  }, [inspectNearby, move]);

  function enterDoor() {
    setDoorOpen(true);
    window.setTimeout(() => {
      setPhase("contradiction");
      setPlayerX(12);
      setDoorOpen(false);
      setMessage(
        "Beyond the door, the same idea looks different. Walk toward the mountain."
      );
    }, 900);
  }

  function resetWorld() {
    setPlayerX(12);
    setDiscovered([]);
    setPhase("explore");
    setDoorOpen(false);
    setBridgeBroken(false);
    setMessage("Follow the lights. Gather evidence about the idea ahead.");
    setStarted(true);
  }

  return (
    <main className={`game-shell phase-${phase} ${started ? "started" : ""}`}>
      <header className="game-hud">
        <div className="game-brand">
          <span className="brand-rune">R</span>
          <div>
            <strong>Reasoning Lab</strong>
            <small>Expedition 01 · The Mountain of Certainty</small>
          </div>
        </div>
        <div className="quest-progress">
          <span>Evidence gathered</span>
          <div className="runes">
            {ideas.map((idea) => (
              <i
                className={discovered.includes(idea.id) ? "lit" : ""}
                key={idea.id}
              />
            ))}
            <i className={bridgeBroken ? "danger-lit" : ""} />
          </div>
          <b>{discovered.length + (bridgeBroken ? 1 : 0)} / 4</b>
        </div>
        <div className="hud-actions">
          <button
            type="button"
            onClick={() => setShowDemo(true)}
            aria-label="Watch narrated demo"
          >
            ▶
          </button>
          <a
            href="https://github.com/fa366193/ai-reasoning-lab"
            target="_blank"
            rel="noreferrer"
            aria-label="View AI Reasoning Lab on GitHub"
          >
            GH
          </a>
          <button
            type="button"
            onClick={() => setSoundOn((current) => !current)}
            aria-label={soundOn ? "Mute ambience" : "Play ambience"}
          >
            {soundOn ? "◖))" : "◖×"}
          </button>
          <button type="button" onClick={() => setShowHelp(true)}>
            ?
          </button>
        </div>
      </header>

      <section className="world" aria-label="Explorable reasoning world">
        <div className="sky">
          <span className="moon" />
          <span className="sun" />
          <span className="cloud cloud-one" />
          <span className="cloud cloud-two" />
          <span className="stars" />
        </div>

        <div className="far-mountains">
          <span />
          <span />
          <span />
        </div>
        <div className="idea-mountain">
          <div className="mountain-title">
            <small>The idea</small>
            <strong>Northstar is a strong investment</strong>
          </div>
          <span className="peak-glow" />
          <span className="mountain-face one" />
          <span className="mountain-face two" />
        </div>

        <div className={`bridge ${bridgeBroken ? "broken" : ""}`}>
          <span className="rope top" />
          <span className="rope bottom" />
          {Array.from({ length: 9 }).map((_, index) => (
            <i key={index} style={{ "--plank": index } as React.CSSProperties} />
          ))}
        </div>

        <div className="ground ground-back" />
        <div className="ground ground-front" />
        <div className="river" />
        <div className="mist" />

        {phase === "explore" &&
          ideas.map((idea) => {
            const found = discovered.includes(idea.id);
            const near = Math.abs(idea.x - playerX) < 7;
            return (
              <button
                type="button"
                className={`idea-object ${found ? "found" : ""} ${near ? "near" : ""}`}
                style={{ left: `${idea.x}%` }}
                key={idea.id}
                onClick={() => {
                  setPlayerX(idea.x);
                  discoverIdea(idea.id);
                }}
                aria-label={`Inspect evidence: ${idea.label}`}
              >
                <span className="idea-orbit" />
                <span className="idea-core">✦</span>
                <strong>{idea.label}</strong>
                {near && <small>Press E to examine</small>}
              </button>
            );
          })}

        {phase === "bias" && (
          <button
            type="button"
            className="bias-door"
            onClick={enterDoor}
            aria-label="Open the contradiction door"
          >
            <span className="door-light" />
            <span className="door-frame">
              <i />
              <b>?</b>
            </span>
            <strong>THE UNSEEN PATH</strong>
            <small>Open the door</small>
          </button>
        )}

        {phase === "contradiction" && (
          <button
            type="button"
            className={`contradiction-object ${bridgeBroken ? "revealed" : ""}`}
            onClick={() => {
              setPlayerX(72);
              setBridgeBroken(true);
              setMessage(
                "Contradiction discovered: three major customers may leave. Your path to certainty can no longer stay intact."
              );
            }}
          >
            <span>!</span>
            <strong>Customer risk</strong>
            <small>Press E to confront</small>
          </button>
        )}

        <div
          className={`traveler ${doorOpen ? "entering" : ""}`}
          style={{ left: `${playerX}%` }}
          aria-label="Your character"
        >
          <span className="traveler-shadow" />
          <span className="cloak" />
          <span className="head" />
          <span className="satchel" />
          <span className="foot left" />
          <span className="foot right" />
        </div>

        <div className="story-caption">
          <span className="speaker">
            {phase === "bias"
              ? "The Lab"
              : phase === "contradiction"
                ? "Your journal"
                : "Inner voice"}
          </span>
          <p>{message}</p>
        </div>

        {phase === "bias" && (
          <div className="bias-reveal" role="dialog" aria-live="assertive">
            <span className="warning-rune">◈</span>
            <p>You have been walking in circles.</p>
            <h1>Confirmation bias detected</h1>
            <p className="bias-copy">
              Every idea you explored supported the belief you already held.
              The world became clearer—but your view became narrower.
            </p>
            <button type="button" onClick={enterDoor}>
              Open the door to contradiction <span>→</span>
            </button>
          </div>
        )}

        {bridgeBroken && (
          <div className="lesson-reveal" role="dialog">
            <p>Contradiction does not destroy the idea.</p>
            <h2>It changes the path to it.</h2>
            <p>
              The new evidence weakened confidence from <b>78%</b> to{" "}
              <b>51%</b>. The mountain still exists, but certainty no longer
              offers a straight bridge.
            </p>
            <button type="button" onClick={resetWorld}>
              Begin a new expedition ↻
            </button>
          </div>
        )}
      </section>

      <div className="controls-bar">
        <div className="key-guide">
          <span>
            <kbd>A</kbd>
            <kbd>D</kbd> Move
          </span>
          <span>
            <kbd>E</kbd> Examine
          </span>
        </div>
        <p>
          Objective:{" "}
          <strong>
            {phase === "explore"
              ? "Investigate the glowing ideas"
              : phase === "bias"
                ? "Open the unseen path"
                : bridgeBroken
                  ? "Reflect on what changed"
                  : "Confront the contradiction"}
          </strong>
        </p>
        <div className="mobile-controls">
          <button
            type="button"
            aria-label="Move left"
            onPointerDown={() => move(-1)}
          >
            ←
          </button>
          <button type="button" onClick={inspectNearby}>
            Examine
          </button>
          <button
            type="button"
            aria-label="Move right"
            onPointerDown={() => move(1)}
          >
            →
          </button>
        </div>
      </div>

      {!started && (
        <div className="opening-screen">
          <div className="opening-mark">◈</div>
          <p>AI Reasoning Lab presents</p>
          <h1>The Mountain of Certainty</h1>
          <blockquote>
            “A belief can look like a destination—until new evidence changes
            the way there.”
          </blockquote>
          <div className="opening-actions">
            <button type="button" onClick={() => setStarted(true)}>
              Begin expedition
            </button>
            <button
              className="secondary-action"
              type="button"
              onClick={() => setShowDemo(true)}
            >
              Watch narrated demo
            </button>
            <a
              href="https://github.com/fa366193/ai-reasoning-lab"
              target="_blank"
              rel="noreferrer"
            >
              View source on GitHub ↗
            </a>
          </div>
          <small>Use A / D or the arrow keys to explore</small>
        </div>
      )}

      {showDemo && (
        <div className="demo-overlay" role="dialog" aria-label="Narrated demo">
          <div className="demo-player">
            <button
              className="close-help"
              type="button"
              onClick={() => setShowDemo(false)}
              aria-label="Close demo"
            >
              ×
            </button>
            <p>Field recording · 01:24</p>
            <h2>See the reasoning world in motion.</h2>
            <video controls autoPlay playsInline>
              <source
                src="/ai-reasoning-lab-demo.mp4"
                type="video/mp4"
              />
              Your browser does not support embedded video.
            </video>
          </div>
        </div>
      )}

      {showHelp && (
        <div className="help-overlay" role="dialog">
          <div>
            <button
              className="close-help"
              type="button"
              onClick={() => setShowHelp(false)}
              aria-label="Close help"
            >
              ×
            </button>
            <p>Field guide</p>
            <h2>Learn by moving through an idea.</h2>
            <ul>
              <li>Move toward glowing evidence with A/D or arrow keys.</li>
              <li>Press E when you are close enough to examine it.</li>
              <li>Your path changes in response to what you choose to see.</li>
            </ul>
          </div>
        </div>
      )}
    </main>
  );
}
