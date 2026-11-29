import React from "react";
import { SectionHeader } from "../components/SectionHeader";
import { LinkArrow } from "../components/LinkArrow";
import { projects } from "../data";

/**
 * ProjectsPage: every project on one page, reached from the nav at
 * #/projects. Each entry links on to its dossier at #/projects/<slug>.
 *
 * Groundwork only: a plain list from `projects` in data.ts. The layout
 * is still to be designed.
 */
export function ProjectsPage() {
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
        <SectionHeader index="01" eyebrow="The catalog" title="Projects" />

        <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {projects.map((p) => (
            <li
              key={p.slug}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-2)",
                padding: "var(--space-5) 0",
                borderTop: "var(--border-hair)",
              }}
            >
              <span className="mono-label">No. {p.index}</span>
              <h2 style={{ fontSize: "var(--text-2xl)" }}>
                <a href={`#/projects/${p.slug}`}>{p.title}</a>
              </h2>
              <p style={{ color: "var(--text-body)" }}>{p.summary}</p>
              <span>
                <LinkArrow href={`#/projects/${p.slug}`}>Dossier</LinkArrow>
              </span>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
