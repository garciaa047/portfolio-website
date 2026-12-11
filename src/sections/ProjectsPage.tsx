import React from "react";
import { LinkArrow } from "../components/LinkArrow";
import { Page } from "../components/Page";
import { DoodleLab } from "../components/doodle/DoodleLab";
import { ReplayTheater } from "../components/pandaplace/ReplayTheater";
import { projects, type Project } from "../data";

/**
 * ProjectsPage: every project in turn, reached from the nav at
 * #/projects. #/projects/<slug> (the front page's "Details") opens the
 * page at that card.
 *
 * One project per row, divided by hairlines. Where there is a live
 * figure it leads: the trained policy on MuJoCo footage, the classifier
 * ready to be drawn on. Beside it the numbers worth reading first and a
 * few short notes on how it works. Styles are in app.css (.proj-*).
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
    <Page
      title="Projects"
      lede="Things I've built. The first two run live in your browser."
    >
      <ol className="proj-list">
        {projects.map((p) => (
          <li key={p.slug}>
            <ProjectCard project={p} theme={theme} />
          </li>
        ))}
      </ol>
    </Page>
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
      <header className="proj-head">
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

        {project.notes.map((n) => (
          <p key={n.title} className="proj-note">
            <strong>{n.title}.</strong> {n.text}
          </p>
        ))}
      </div>

      <footer className="proj-foot">
        <p className="proj-tags">{project.tags.join(" · ")}</p>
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
