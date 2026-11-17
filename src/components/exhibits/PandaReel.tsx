import React from "react";
import { ClipPlayer, fetchClips, type Clip } from "../pandaplace/ClipPlayer";

/** The evaluation suite shown on the front page: everything randomized. */
const SUITE = "random_goal_object";

/**
 * PandaReel: the trained policy on a loop. Real MuJoCo footage from the
 * hardest evaluation suite, one episode after another. Falls back to the
 * still when the footage can't be fetched, and for reduced-motion users,
 * who shouldn't get video that plays itself.
 */
export function PandaReel({
  width,
  still,
  stillAlt,
}: {
  /** Pixels, capped at the container; or any CSS width. */
  width: number | string;
  still?: string;
  stillAlt?: string;
}) {
  const [clips, setClips] = React.useState<Clip[] | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const [reduce] = React.useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  React.useEffect(() => {
    if (reduce) return;
    let alive = true;
    fetchClips().then(
      (data) => {
        if (!alive) return;
        const suite = data.theater[SUITE] ?? Object.values(data.theater)[0];
        if (suite && suite.length > 0) setClips(suite);
        else setFailed(true);
      },
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [reduce]);

  const frame: React.CSSProperties = {
    display: "block",
    width: typeof width === "number" ? `min(${width}px, 100%)` : width,
    aspectRatio: "4 / 3",
    borderRadius: "var(--radius-sm)",
    border: "var(--border-hair)",
  };

  if (reduce || failed) {
    return still ? (
      <img
        src={`${import.meta.env.BASE_URL}${still}`}
        alt={stillAlt ?? ""}
        style={{ ...frame, objectFit: "cover" }}
      />
    ) : (
      <div style={frame} />
    );
  }

  // Holds the figure's place while the manifest loads.
  if (!clips) {
    return <div style={{ ...frame, background: "var(--field-shade)" }} />;
  }

  return (
    <ClipPlayer
      clip={clips[index % clips.length]}
      width={width}
      loop={clips.length === 1}
      onEnded={() => setIndex((n) => (n + 1) % clips.length)}
    />
  );
}
