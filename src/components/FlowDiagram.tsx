import React from "react";

export interface FlowNode {
  label: string;
  /** A short line under the label. */
  sub?: string;
  /** Mark in red ink: the part the project is about. */
  focus?: boolean;
  /** Requests reach it less often: its packets run slower and sparser,
      and the box is hatched. */
  slow?: boolean;
}

export interface FlowColumn {
  /** The step, set in red pen above the column, e.g. "route". */
  step: string;
  nodes: FlowNode[];
}

/**
 * FlowDiagram: how a request moves through a project, drawn like a
 * technical sketch on graph paper. Columns of boxes, numbered in red
 * pen, joined by ruled connectors that fan out to each branch. Small
 * red packets run along the connectors to show traffic, slower and
 * sparser toward a node marked slow. The figure for a project that
 * has no footage or live demo. Styles are in app.css (.flow-*).
 */
export function FlowDiagram({
  columns,
  footer,
  caption,
}: {
  /** Left to right; a column of several nodes fans out. */
  columns: FlowColumn[];
  /** A second, smaller line under the flow, left to right. */
  footer?: { note: string; nodes: FlowNode[] };
  caption: string;
}) {
  return (
    <figure className="proj-panel flow">
      <div
        className="texture-backdrop wire-grid fade-radial"
        aria-hidden="true"
      />

      <div
        className="flow-main"
        style={{
          gridTemplateColumns: columns
            // Columns shrink below their content on a phone, where the
            // labels wrap, rather than overflow the plate.
            .map((_, i) =>
              i
                ? "var(--flow-conn) minmax(0, max-content)"
                : "minmax(0, max-content)",
            )
            .join(" "),
        }}
      >
        {columns.map((col, i) => (
          <React.Fragment key={i}>
            <span
              className="flow-step"
              style={{ gridRow: 1, gridColumn: i * 2 + 1 }}
            >
              <span className="flow-step-num">{i + 1}</span> {col.step}
            </span>
            {i > 0 && (
              <Connector
                from={columns[i - 1].nodes.length}
                to={col.nodes}
                column={i * 2}
              />
            )}
            <div
              className="flow-col"
              style={{ gridRow: 2, gridColumn: i * 2 + 1 }}
            >
              {col.nodes.map((n, j) => (
                <Node key={j} node={n} />
              ))}
            </div>
          </React.Fragment>
        ))}
      </div>

      {footer && (
        <div className="flow-footer">
          <span className="mono-label">{footer.note}</span>
          <div className="flow-footer-row">
            {footer.nodes.map((n, i) => (
              <React.Fragment key={n.label}>
                {i > 0 && <span className="flow-link" aria-hidden="true" />}
                <Node node={n} small />
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      <figcaption className="proj-caption">{caption}</figcaption>
    </figure>
  );
}

/** The ruled lines between two columns: one lane per target node, a
    spine joining them when the flow fans out, and a packet on each. */
function Connector({
  from,
  to,
  column,
}: {
  from: number;
  to: FlowNode[];
  column: number;
}) {
  const fan = from === 1 && to.length > 1;
  return (
    <div
      className={`flow-conn${fan ? " is-fan" : ""}`}
      aria-hidden="true"
      style={{
        gridRow: 2,
        gridColumn: column,
        // The lane count, so the spine can find the first and last middles.
        ["--n" as string]: to.length,
      }}
    >
      {to.map((n, i) => {
        const k = (to.length - 1) / 2 - i;
        // In a fan, packets leave the stem in turn, 0.7 s apart (the
        // stem takes 0.4 s), so two are never on it at once. The middle
        // lane runs straight through rather than idling at the spine.
        const delay = fan ? i * 0.7 : i * 0.45 + column * 0.3;
        const cls = [
          "flow-lane",
          n.slow && "is-slow",
          fan && k === 0 && "is-straight",
        ]
          .filter(Boolean)
          .join(" ");
        return (
        <div
          key={i}
          className={cls}
          // How many lanes above or below the middle this one sits, so a
          // packet in a fan can start on the stem and run down the spine.
          style={{ ["--k" as string]: k }}
        >
          <span
            className="flow-packet"
            style={{ animationDelay: `${delay.toFixed(2)}s` }}
          />
        </div>
        );
      })}
    </div>
  );
}

function Node({ node, small }: { node: FlowNode; small?: boolean }) {
  const cls = [
    "flow-node",
    node.focus && "is-focus",
    node.slow && "is-slow",
    small && "is-small",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={cls}>
      <span className="flow-label">{node.label}</span>
      {node.sub && <span className="flow-sub">{node.sub}</span>}
    </div>
  );
}
