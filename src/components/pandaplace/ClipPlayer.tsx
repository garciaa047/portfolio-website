import { fetchJson } from "./replay";

/** clips.json manifest: real MuJoCo footage rendered by scripts/export_clips.py. */
export interface Clip {
  file: string;
  success: number;
  solved_at: number | null;
  goal: number[];
}

export interface ClipsFile {
  theater: Record<string, Clip[]>;
  chronicle: (Clip & { steps: number; stage: string })[];
}

export const fetchClips = () => fetchJson<ClipsFile>("clips");

/**
 * ClipPlayer: real MuJoCo footage of the trained policy, in full colour.
 * `onEnded` fires so the parent can advance to the next episode.
 */
export function ClipPlayer({
  clip,
  width = 480,
  loop = false,
  onEnded,
}: {
  clip: Clip;
  /** Pixels, capped at the container; or any CSS width. */
  width?: number | string;
  loop?: boolean;
  onEnded?: () => void;
}) {
  // The frame holds the size, not the video: a new clip mounts a fresh
  // <video> with no size of its own until its metadata loads, which used
  // to shrink the box for a moment on every switch.
  return (
    <div
      style={{
        position: "relative",
        width: typeof width === "number" ? "100%" : width,
        maxWidth: typeof width === "number" ? `${width}px` : undefined,
        aspectRatio: "4 / 3",
        borderRadius: "var(--radius-sm)",
        border: "var(--border-hair)",
        overflow: "hidden",
        background: "var(--field-shade)",
      }}
    >
      <video
        key={clip.file}
        src={`${import.meta.env.BASE_URL}pandaplace/clips/${clip.file}`}
        autoPlay
        loop={loop}
        muted
        playsInline
        onEnded={onEnded}
        style={{
          position: "absolute",
          inset: 0,
          display: "block",
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    </div>
  );
}
