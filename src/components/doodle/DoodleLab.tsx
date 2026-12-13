import React from "react";
import {
  attribution,
  forward,
  loadDoodleModel,
  preprocessDrawing,
  type DoodleModel,
} from "../../lib/doodleNet";
import { DrawingCanvas, type DrawingCanvasHandle } from "./DrawingCanvas";
import { SPECIMENS } from "./specimens";
import { NetworkViz, type VizFrame } from "./NetworkViz";

const PREDICT_INTERVAL = 70; // ms, same cadence as the desktop app
const HOLD_MS = 2600; // how long a finished sample stays before the next
const IDLE_MS = 9000; // quiet time after the visitor's last stroke before the reel resumes

/**
 * DoodleLab: the classifier, live, at the size of a project card. The
 * actual weights trained by the NumPy project run in the browser: draw in
 * the tray and watch the real activations light the network, with the
 * class probabilities read off its output layer.
 *
 * Like the front page, the ghost draws each class in turn. The chip of
 * the class being drawn lights up, so the chips read as buttons. The
 * visitor's first stroke stops the reel; it starts again after a quiet
 * spell.
 */
export function DoodleLab({ theme }: { theme: "light" | "dark" }) {
  const [model, setModel] = React.useState<DoodleModel | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const frameRef = React.useRef<VizFrame>({
    result: null,
    attribution: null,
    stamp: 0,
  });
  const lastRunRef = React.useRef(0);
  const pendingRef = React.useRef<number | null>(null);
  const trayRef = React.useRef<DrawingCanvasHandle>(null);

  // The sample reel. `sample` is the class on the tray, lit in the chips.
  const [sample, setSample] = React.useState<string | null>(null);
  const reelRef = React.useRef({ index: 0, timer: 0, idle: 0 });

  const play = React.useCallback(
    (name: string) => {
      if (!model || !SPECIMENS[name]) return;
      const names = model.classNames;
      // The reel carries on from the class after this one.
      reelRef.current.index = names.indexOf(name) + 1;
      window.clearTimeout(reelRef.current.timer);
      window.clearTimeout(reelRef.current.idle);
      setSample(name);
      trayRef.current?.playGhost(SPECIMENS[name]);
    },
    [model],
  );

  const playNext = React.useCallback(() => {
    if (!model) return;
    const names = model.classNames.filter((c) => SPECIMENS[c]);
    if (names.length === 0) return;
    play(names[reelRef.current.index % names.length]);
  }, [model, play]);

  // Once the weights are in, wait a moment, then start the reel.
  React.useEffect(() => {
    if (!model) return;
    const reel = reelRef.current;
    reel.timer = window.setTimeout(playNext, 600);
    return () => {
      window.clearTimeout(reel.timer);
      window.clearTimeout(reel.idle);
    };
  }, [model, playNext]);

  const handleGhostEnd = React.useCallback(() => {
    // Reduced motion: one finished sample, held. No slideshow.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearTimeout(reelRef.current.timer);
    reelRef.current.timer = window.setTimeout(playNext, HOLD_MS);
  }, [playNext]);

  // The visitor's pen: stop the reel while it's down, and restart the
  // reel once they've left the tray alone for a while after lifting it.
  // The quiet spell counts from the last pen-up, never from a pen-down,
  // so a long stroke can't be cut off by the reel.
  const handleUserInk = React.useCallback(
    (phase: "down" | "up") => {
      const reel = reelRef.current;
      window.clearTimeout(reel.timer);
      window.clearTimeout(reel.idle);
      if (phase === "down") {
        setSample(null);
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
      reel.idle = window.setTimeout(playNext, IDLE_MS);
    },
    [playNext],
  );

  React.useEffect(() => {
    let alive = true;
    loadDoodleModel()
      .then((m) => alive && setModel(m))
      .catch((e) => alive && setError(String(e)));
    return () => {
      alive = false;
      if (pendingRef.current) window.clearTimeout(pendingRef.current);
    };
  }, []);

  const runInference = React.useCallback(
    (canvas: HTMLCanvasElement) => {
      if (!model) return;
      const x = preprocessDrawing(canvas);
      if (!x) return;
      const result = forward(model, x);
      frameRef.current = {
        result,
        attribution: attribution(model, result),
        stamp: performance.now(),
      };
    },
    [model],
  );

  const handleDraw = React.useCallback(
    (canvas: HTMLCanvasElement, drawing: boolean) => {
      const now = performance.now();
      const elapsed = now - lastRunRef.current;
      if (!drawing || elapsed >= PREDICT_INTERVAL) {
        lastRunRef.current = now;
        runInference(canvas);
      } else if (pendingRef.current === null) {
        pendingRef.current = window.setTimeout(() => {
          pendingRef.current = null;
          lastRunRef.current = performance.now();
          runInference(canvas);
        }, PREDICT_INTERVAL - elapsed);
      }
    },
    [runInference],
  );

  const handleClear = React.useCallback(() => {
    frameRef.current = { result: null, attribution: null, stamp: 0 };
  }, []);

  if (error) {
    return (
      <Panel caption="The live classifier failed to load">
        <p style={{ color: "var(--text-soft)", padding: "var(--space-5)" }}>
          The trained weights couldn't be fetched ({error}). Try reloading
          the page.
        </p>
      </Panel>
    );
  }

  if (!model) {
    return (
      <Panel caption="Loading">
        <p
          style={{
            fontFamily: "var(--font-serif)",
            fontStyle: "italic",
            color: "var(--text-muted)",
            padding: "var(--space-6)",
          }}
        >
          fetching the trained weights, 484 KB
        </p>
      </Panel>
    );
  }

  return (
    <Panel caption="Draw one of the five, or pick one to have it drawn. Red marks the pixels that decided it.">
      {/* The tray and its samples on the left, the network on the
          right: one row, so the card is as tall as the tray. */}
      <div className="lab-grid">
        <div className="lab-tray">
          <DrawingCanvas
            ref={trayRef}
            theme={theme}
            size="min(200px, 64vw)"
            onDraw={handleDraw}
            onClear={handleClear}
            onGhostEnd={handleGhostEnd}
            onUserInk={handleUserInk}
            sampleName={sample ?? undefined}
            sampleLabel={false}
          />
          <div className="lab-chips" role="group" aria-label="Draw a sample">
            {model.classNames.map((c) => (
              <button
                key={c}
                type="button"
                className="lab-chip"
                aria-pressed={c === sample}
                title={`Draw ${c === "airplane" || c === "apple" ? "an" : "a"} ${c}`}
                onClick={() => play(c)}
              >
                <span aria-hidden="true">✎</span> {c}
              </button>
            ))}
          </div>
        </div>
        <div className="lab-net">
          <NetworkViz model={model} frame={frameRef} />
        </div>
      </div>
    </Panel>
  );
}

/** One figure on the card's sunken plate, captioned in mono. */
function Panel({
  caption,
  children,
}: {
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="proj-panel">
      {children}
      <figcaption className="proj-caption">{caption}</figcaption>
    </figure>
  );
}
