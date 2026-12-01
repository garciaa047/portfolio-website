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

const PREDICT_INTERVAL = 70; // ms, the cadence the Projects page's lab uses
const HOLD_MS = 2600; // how long a finished sample stays before the next

/**
 * useLiveDoodle: the classifier at front-page size. The same trained
 * weights the Projects page runs, with just the tray and the verdict: no
 * network view, no recorder. Returns the two pieces separately so the
 * exhibit can set the tray as its figure and the verdict in its text.
 *
 * Once the weights load, the ghost draws each of the five classes in
 * turn, so the exhibit shows the network changing its answer before
 * anyone touches it.
 */
export function useLiveDoodle(
  theme: "light" | "dark",
  /** CSS width of the drawing surface. */
  size: string,
): {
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

  // The sample reel: the ghost draws each class in turn, holds it long
  // enough for the verdict to be read, then moves on. It stops for good
  // the moment the visitor draws.
  const [sample, setSample] = React.useState<string | null>(null);
  const reelRef = React.useRef({ index: 0, timer: 0 });

  const playNext = React.useCallback(() => {
    if (touchedRef.current || !model) return;
    const names = model.classNames.filter((c) => SPECIMENS[c]);
    if (names.length === 0) return;
    const name = names[reelRef.current.index % names.length];
    reelRef.current.index += 1;
    setSample(name);
    trayRef.current?.playGhost(SPECIMENS[name]);
  }, [model]);

  // Wait out the page's entrance before the first sample.
  React.useEffect(() => {
    if (!model) return;
    const reel = reelRef.current;
    reel.timer = window.setTimeout(playNext, 1600);
    return () => window.clearTimeout(reel.timer);
  }, [model, playNext]);

  const handleGhostEnd = React.useCallback(() => {
    // Reduced motion: one finished sample, held. No slideshow.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearTimeout(reelRef.current.timer);
    reelRef.current.timer = window.setTimeout(playNext, HOLD_MS);
  }, [playNext]);

  const handleUserInk = React.useCallback(() => {
    touchedRef.current = true;
    window.clearTimeout(reelRef.current.timer);
    setSample(null);
  }, []);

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
      onGhostEnd={handleGhostEnd}
      onUserInk={handleUserInk}
      sampleName={sample ?? undefined}
      size={size}
      compact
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
