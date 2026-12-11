import React from "react";
import { CornerMarks } from "../components/Decor";
import { LinkArrow } from "../components/LinkArrow";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import { DoodleLab } from "../components/doodle/DoodleLab";
import { ReplayTheater } from "../components/pandaplace/ReplayTheater";
import { projects, type Project } from "../data";

/**
 * ProjectsPage: every project as one card, reached from the nav at
 * #/projects. #/projects/<slug> (the front page's "Details") opens the
 * page at that card.
 *
 * Each card leads with the real thing, running: the trained policy on
 * MuJoCo footage, the classifier ready to be drawn on. Beside it, the
 * numbers worth reading first and three short notes on how it works.
 * Styles are in app.css (.proj-*).
 */
export function ProjectsPage({
  focus,
  theme,
}: {
  focus?: string;
  theme: "light" | "dark";
}) {
  const firstScroll = React.useRef(true);
  React.useEffect(() => {
    const first = firstScroll.current;
    firstScroll.current = false;
    const el = focus ? document.getElementById(`project-${focus}`) : null;
    if (el) {
      el.scrollIntoView({ behavior: first ? "instant" : "smooth" });
    } else if (first) {
      // Instant, so the page turn opens at the top.
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [focus]);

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

        <ol className="proj-list">
          {projects.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} theme={theme} />
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}

function ProjectCard({
  project,
  theme,
}: {
  project: Project;
  theme: "light" | "dark";
}) {
  const figure =
    project.slug === "doodle-classifier" ? (
      <DoodleLab theme={theme} />
    ) : project.slug === "pandaplace" ? (
      <figure className="proj-panel">
        <ReplayTheater size={540} />
        <figcaption className="proj-caption">
          The trained policy, straight from the simulator. Red sphere is the
          goal, blue cube the object.
        </figcaption>
      </figure>
    ) : null;

  return (
    <article
      id={`project-${project.slug}`}
      className={`proj-card${figure ? "" : " no-figure"}`}
    >
      <CornerMarks opacity={0.3} />

      <header className="proj-head">
        <div className="proj-kicker">
          <span className="mono-label">
            No. {project.index} · {project.kind}
          </span>
          {project.status && <Status>{project.status}</Status>}
        </div>
        <h2>{project.title}</h2>
        <p className="proj-pitch">{project.pitch}</p>
      </header>

      {figure && <div className="proj-figure">{figure}</div>}

      <div className="proj-facts">
        <dl className="proj-metrics">
          {project.metrics.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>

        <ol className="proj-notes">
          {project.notes.map((n) => (
            <li key={n.title}>
              <span className="mono-label">{n.title}</span>
              <p>{n.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <footer className="proj-foot">
        <div className="proj-tags" aria-label="Stack">
          {project.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <div className="proj-links">
          {project.live && (
            <LinkArrow
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              direction="up-right"
            >
              Live
            </LinkArrow>
          )}
          {project.github && (
            <LinkArrow
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              direction="up-right"
            >
              Code
            </LinkArrow>
          )}
        </div>
      </footer>
    </article>
  );
}

/** A living status: red pulse dot and a red-ink label. */
function Status({ children }: { children: React.ReactNode }) {
  return (
    <span className="proj-status">
      <span className="pulse-dot" />
      {children}
    </span>
  );
}
