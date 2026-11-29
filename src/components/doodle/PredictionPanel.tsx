import React from "react";

const MIN_CONFIDENCE = 0.3; // below this the drawing is treated as unfinished

/**
 * PredictionPanel: ranked class probabilities as inked
 * bars; the winner gets the red pen once the network is at least 30%
 * sure (the same threshold the desktop app used).
 *
 * The rows are always there, at 0% before anything is drawn, and every
 * column has a fixed width, so the panel never changes size as the
 * verdict changes.
 */
export function PredictionPanel({
  classNames,
  probs,
  compact = false,
}: {
  classNames: string[];
  probs: Float32Array | null;
  /** Narrow form: label and figure on one line, the bar beneath. */
  compact?: boolean;
}) {
  const ranked = classNames
    .map((name, i) => ({ name, p: probs ? probs[i] : 0 }))
    .sort((a, b) => b.p - a.p);
  const confident = probs !== null && ranked[0].p >= MIN_CONFIDENCE;

  // Wide enough for the longest name with the star in front of it,
  // tracking included. The star's slot is reserved on every row so a
  // label never shifts when it becomes the winner.
  const labelChars = Math.max(...classNames.map((n) => n.length)) + 2;
  const labelWidth = `calc(${labelChars}ch + ${labelChars} * var(--tracking-label))`;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        // A parent can tighten the rows by setting --verdict-gap.
        gap: compact ? "var(--space-2)" : "var(--verdict-gap, var(--space-3))",
        width: "100%",
      }}
    >
      {ranked.map(({ name, p }, rank) => {
        const isTop = rank === 0 && confident;
        return (
          <div
            key={name}
            style={{
              display: "grid",
              gridTemplateColumns: compact ? "1fr auto" : `${labelWidth} 1fr 6ch`,
              alignItems: "center",
              gap: compact ? "3px var(--space-2)" : "var(--space-3)",
              // The column widths above are in this font's ch.
              fontFamily: "var(--font-mono)",
              fontSize: "var(--label-sm)",
            }}
          >
            <span
              style={{
                letterSpacing: "var(--tracking-label)",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                color: isTop ? "var(--annotation)" : "var(--text-soft)",
              }}
            >
              <span style={{ visibility: isTop ? "visible" : "hidden" }}>✳ </span>
              {name}
            </span>
            <span
              style={{
                position: "relative",
                // Compact: the bar drops to its own line under the label.
                ...(compact ? { gridColumn: "1 / -1", order: 1 } : {}),
                height: compact ? 5 : 7,
                border: "var(--border-hair)",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  right: `${(1 - p) * 100}%`,
                  background: isTop ? "var(--annotation)" : "var(--text-muted)",
                  opacity: isTop ? 0.85 : 0.55,
                  transition: "right 120ms linear",
                }}
              />
            </span>
            <span
              style={{
                whiteSpace: "nowrap",
                color: isTop ? "var(--annotation)" : "var(--text-muted)",
                textAlign: "right",
              }}
            >
              {(p * 100).toFixed(1)}%
            </span>
          </div>
        );
      })}
      {/* The note's line is always reserved, so its coming and going
          doesn't change the panel's height. */}
      <Idle hidden={confident}>
        {probs ? "nothing above 30% confidence yet." : "draw something in the tray."}
      </Idle>
    </div>
  );
}

function Idle({ children, hidden = false }: { children: React.ReactNode; hidden?: boolean }) {
  return (
    <p
      aria-hidden={hidden || undefined}
      style={{
        fontFamily: "var(--font-serif)",
        fontStyle: "italic",
        color: "var(--text-muted)",
        fontSize: "var(--text-base)",
        margin: 0,
        visibility: hidden ? "hidden" : "visible",
      }}
    >
      {children}
    </p>
  );
}
