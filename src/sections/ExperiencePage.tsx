import React from "react";
import { SectionHeader } from "../components/SectionHeader";
import { experience } from "../data";

/**
 * ExperiencePage: every role in full, reached from the nav at
 * #/experience. The front page keeps its short list; this is where the
 * whole of each post can be read.
 *
 * Groundwork only: a plain list from `experience` in data.ts. The layout
 * is still to be designed.
 */
export function ExperiencePage() {
  React.useEffect(() => {
    // Instant, so the page turn opens at the top (see ProjectPage).
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      <main
        style={{
          maxWidth: "var(--container)",
          margin: "0 auto",
          padding: "calc(var(--nav-h) + var(--space-9)) var(--gutter) var(--space-10)",
        }}
      >
        <SectionHeader index="02" eyebrow="Where I've worked" title="Experience" />

        <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {experience.map((item) => (
            <li
              key={`${item.org}-${item.period}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-2)",
                padding: "var(--space-5) 0",
                borderTop: "var(--border-hair)",
              }}
            >
              <span className="mono-label">
                {item.period} · {item.org}
              </span>
              <h2 style={{ fontSize: "var(--text-2xl)" }}>{item.role}</h2>
              <p style={{ color: "var(--text-body)" }}>{item.detail}</p>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
