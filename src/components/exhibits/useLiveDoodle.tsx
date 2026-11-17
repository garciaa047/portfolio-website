import React from "react";
import {
  forward,
  loadDoodleModel,
  preprocessDrawing,
  type DoodleModel,
} from "../../lib/doodleNet";
import { DrawingCanvas, type DrawingCanvasHandle } from "../doodle/DrawingCanvas";
import { PredictionPanel } from "../doodle/PredictionPanel";
import { SPECIMENS } from "../doodle/specimens";

const PREDICT_INTERVAL = 70; // ms, the cadence the dossier's lab uses

/**
 * useLiveDoodle: the classifier at front-page size. The same trained
 * weights the dossier runs, with just the tray and the verdict: no
 * network view, no recorder. Returns the two pieces separately so the
 * exhibit can set the tray as its figure and the verdict in its text.
 *
 * Once the weights load, the ghost draws a clock so the exhibit performs
 * before anyone touches it.
 */
export function useLiveDoodle(theme: "light" | "dark"): {
  tray: React.ReactNode;
  verdict: React.ReactNode;
  failed: boolean;
} {
  const [model, setModel] = React.useState<DoodleModel | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [probs, setProbs] = React.useState<Float32Array | null>(null);

  const trayRef = React.useRef<DrawingCanvasHandle>(null);
  const touchedRef = React.useRef(false);
  const lastRunRef = React.useRef(0);
  const pendingRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    let alive = true;
    loadDoodleModel().then(
      (m) => alive && setModel(m),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
      if (pendingRef.current) window.clearTimeout(pendingRef.current);
    };
  }, []);

  // Wait out the page's entrance before the ghost starts drawing.
  React.useEffect(() => {
    if (!model) return;
    const t = window.setTimeout(() => {
      if (!touchedRef.current) trayRef.current?.playGhost(SPECIMENS.clock);
    }, 1600);
    return () => window.clearTimeout(t);
  }, [model]);

  const run = React.useCallback(
    (canvas: HTMLCanvasElement) => {
      if (!model) return;
      const x = preprocessDrawing(canvas);
      if (!x) return;
      setProbs(forward(model, x).probs);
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
        run(canvas);
      } else if (pendingRef.current === null) {
        pendingRef.current = window.setTimeout(() => {
          pendingRef.current = null;
          lastRunRef.current = performance.now();
          run(canvas);
        }, PREDICT_INTERVAL - elapsed);
      }
    },
    [run],
  );

  const handleClear = React.useCallback(() => setProbs(null), []);

  const tray = (
    <DrawingCanvas
      ref={trayRef}
      theme={theme}
      onDraw={handleDraw}
      onClear={handleClear}
    />
  );

  const verdict = model ? (
    <PredictionPanel classNames={model.classNames} probs={probs} />
  ) : (
    <p
      style={{
        fontFamily: "var(--font-serif)",
        fontStyle: "italic",
        color: "var(--text-muted)",
        margin: 0,
      }}
    >
      {failed
        ? "the trained weights couldn't be fetched."
        : "fetching the trained weights…"}
    </p>
  );

  return { tray, verdict, failed };
}
