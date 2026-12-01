import React from "react";
import {
  attribution,
  forward,
  loadDoodleModel,
  preprocessDrawing,
  type DoodleModel,
} from "../../lib/doodleNet";
import { Tag } from "../Tag";
import { DrawingCanvas, type DrawingCanvasHandle } from "./DrawingCanvas";
import { SPECIMENS } from "./specimens";
import { NetworkViz, type VizFrame } from "./NetworkViz";

const PREDICT_INTERVAL = 70; // ms, same cadence as the desktop app

/**
 * DoodleLab: the classifier, live, at the size of a project card. The
 * actual weights trained by the NumPy project run in the browser: draw in
 * the tray and watch the real activations light the network, with the
 * class probabilities read off its output layer.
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

  // Once the weights are in, the ghost draws the clock so the whole
  // apparatus performs before anyone touches the tray, unless the
  // visitor has already started drawing.
  const touchedRef = React.useRef(false);
  React.useEffect(() => {
    if (!model) return;
    const t = window.setTimeout(() => {
      if (!touchedRef.current) trayRef.current?.playGhost(SPECIMENS.clock);
    }, 600);
    return () => window.clearTimeout(t);
  }, [model]);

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
      touchedRef.current = true;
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
          The trained weights couldn't be fetched ({error}). The network
          just can't perform today.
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
      <div className="lab-chips">
        {model.classNames.map((c) => (
          <button
            key={c}
            type="button"
            title={`let the ghost draw ${c === "airplane" || c === "apple" ? "an" : "a"} ${c}`}
            onClick={() => SPECIMENS[c] && trayRef.current?.playGhost(SPECIMENS[c])}
            style={{
              all: "unset",
              cursor: "pointer",
              display: "inline-flex",
            }}
          >
            <Tag>{c} ✎</Tag>
          </button>
        ))}
      </div>
      <div className="lab-grid">
        <DrawingCanvas
          ref={trayRef}
          theme={theme}
          size="min(220px, 64vw)"
          onDraw={handleDraw}
          onClear={handleClear}
        />
        <NetworkViz model={model} frame={frameRef} />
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
