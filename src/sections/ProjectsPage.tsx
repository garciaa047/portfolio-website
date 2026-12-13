import React from "react";
import { FlappyChart } from "../components/FlappyChart";
import { FlowDiagram } from "../components/FlowDiagram";
import { LinkArrow } from "../components/LinkArrow";
import { Page } from "../components/Page";
import { Status } from "../components/Status";
import { DoodleLab } from "../components/doodle/DoodleLab";
import { ReplayTheater } from "../components/pandaplace/ReplayTheater";
import { projects, type Project } from "../data";

/**
 * ProjectsPage: every project, reached from the nav at #/projects.
 * #/projects/<slug> (the front page's "Details", or the side rail)
 * opens the page at that card.
 *
 * Every project is the same row, about the same height: on the left
 * what it is, the numbers, the GitHub button, and how it works folded
 * away; on the right its figure, on one sunken plate. The figure is the
 * live demo where there is one, footage where there is some, and a
 * diagram of how a request moves where there is neither. A thin rail
 * down the left edge lists every project, marks the one in view, and
 * jumps to any of them. Styles are in app.css (.proj-*).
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
      // The card asked for opens its notes.
      el.querySelector("details")?.setAttribute("open", "");
      el.scrollIntoView({ behavior: first ? "instant" : "smooth" });
    } else if (first) {
      // Instant, so the page turn opens at the top.
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [focus]);

  return (
    <Page title="Projects" compact>
      <ProjectRail />
      <ol className="proj-list">
        {projects.map((p) => (
          <li key={p.slug}>
            <ProjectRow project={p} theme={theme} />
          </li>
        ))}
      </ol>
    </Page>
  );
}

/* ------------------------------------------------------------------ */
/* The rail: every project, pinned to the left edge as you scroll.     */

function ProjectRail() {
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLOListElement>(null);
  const markerRef = React.useRef<HTMLSpanElement>(null);

  // The red marker follows your place on the page. Reading from a line
  // 35% of the way down the window, it sits on a project's number while
  // that project's top passes the line, and slides toward the next
  // number in step with the scroll to the next project.
  React.useEffect(() => {
    const list = listRef.current;
    const marker = markerRef.current;
    if (!list || !marker) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const links = [...list.querySelectorAll<HTMLElement>("a")];
      const cards = projects.map((p) =>
        document.getElementById(`project-${p.slug}`),
      );
      if (links.length === 0 || cards.some((c) => !c)) return;

      // Number centres, relative to the list.
      const top0 = list.getBoundingClientRect().top;
      const centres = links.map((a) => {
        const r = a.getBoundingClientRect();
        return r.top - top0 + r.height / 2;
      });
      // Where each card starts, against the reading line; the last
      // card's end stands in as one more start.
      const line = window.innerHeight * 0.35;
      const starts = cards.map((c) => c!.getBoundingClientRect().top - line);
      starts.push(cards[cards.length - 1]!.getBoundingClientRect().bottom - line);
      // The first project counts from the top of the page, so the marker
      // starts on 01 rather than partway down.
      starts[0] = -window.scrollY;

      // A fractional index into the numbers.
      let i = 0;
      while (i < cards.length - 1 && starts[i + 1] <= 0) i++;
      const span = starts[i + 1] - starts[i];
      const t = span > 0 ? Math.min(1, Math.max(0, -starts[i] / span)) : 0;
      // The last card has no next number: hold on it.
      const pos = i === cards.length - 1 ? i : i + t;

      const lo = Math.floor(pos);
      const hi = Math.min(lo + 1, centres.length - 1);
      const y = centres[lo] + (centres[hi] - centres[lo]) * (pos - lo);
      marker.style.transform = `translateY(${y.toFixed(1)}px) translateY(-50%)`;
      marker.style.opacity = "1";
      setActive(Math.round(pos));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Cards change height as figures load and notes open.
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, []);

  return (
    <nav className="proj-rail" aria-label="All projects">
      {/* Beside the list, not in it; the rail is fixed, so both measure
          from the same top. */}
      <span ref={markerRef} className="proj-rail-marker" aria-hidden="true" />
      <ol ref={listRef}>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <a
              href={`#/projects/${p.slug}`}
              aria-current={i === active ? "true" : undefined}
            >
              <span className="proj-rail-num">{p.index}</span>
              <span className="proj-rail-name">{p.short}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* A project: the text on the left, its figure on the right.           */

function ProjectRow({
  project,
  theme,
}: {
  project: Project;
  theme: "light" | "dark";
}) {
  const label = [`No. ${project.index}`, project.kind, project.year]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      id={`project-${project.slug}`}
      // The doodle bench needs the width: tray and network side by side.
      className={`proj-row${project.slug === "doodle-classifier" ? " is-wide" : ""}`}
    >
      <div className="proj-text">
        <div className="proj-meta">
          <span className="mono-label">{label}</span>
          {project.status && <Status>{project.status}</Status>}
        </div>

        <h2>{project.title}</h2>
        <p className="proj-pitch">{project.pitch}</p>

        {project.metrics.length > 0 && (
          <dl className="proj-metrics">
            {project.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {(project.github || project.live) && (
          <div className="proj-actions">
            {project.github && (
              <a
                className="proj-btn"
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GitHubMark />
                View code on GitHub
              </a>
            )}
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
          </div>
        )}

        <details className="proj-more">
          <summary className="mono-label">How it works</summary>
          <div className="proj-more-body">
            {project.notes.map((n) => (
              <p key={n.title} className="proj-note">
                <strong>{n.title}.</strong> {n.text}
              </p>
            ))}
          </div>
        </details>

        <p className="proj-tags">{project.tags.join(" · ")}</p>
      </div>

      <div className="proj-fig">
        <Figure project={project} theme={theme} />
      </div>
    </article>
  );
}

/** Each project's figure, on the same sunken plate. */
function Figure({
  project,
  theme,
}: {
  project: Project;
  theme: "light" | "dark";
}) {
  switch (project.slug) {
    case "pandaplace":
      return (
        <figure className="proj-panel">
          <ReplayTheater size={440} />
          <figcaption className="proj-caption">
            The trained policy, straight from the simulator. Red sphere is
            the goal, blue cube the object.
          </figcaption>
        </figure>
      );

    case "doodle-classifier":
      return <DoodleLab theme={theme} />;

    case "avion-rewards":
      return (
        <FlowDiagram
          columns={[
            {
              step: "ask",
              nodes: [{ label: "User", sub: "plain English" }],
            },
            {
              step: "route",
              nodes: [{ label: "Router agent", sub: "reads the request", focus: true }],
            },
            {
              step: "redeem",
              nodes: [
                { label: "Travel", sub: "subagent" },
                { label: "Merchandise", sub: "subagent" },
                { label: "Tech", sub: "subagent" },
              ],
            },
          ]}
          caption="Each request goes to the subagent for its category."
        />
      );

    case "inference-gateway":
      return (
        <FlowDiagram
          columns={[
            {
              step: "send",
              nodes: [{ label: "Load generator", sub: "fixed · Poisson · ramp" }],
            },
            {
              step: "balance",
              nodes: [{ label: "Gateway", sub: "least-conn", focus: true }],
            },
            {
              step: "serve",
              nodes: [
                { label: "Worker", sub: "~20 ms" },
                { label: "Worker", sub: "~20 ms" },
                { label: "Worker", sub: "5× slower", slow: true },
              ],
            },
          ]}
          footer={{
            note: "Watching it",
            nodes: [
              { label: "/metrics" },
              { label: "Prometheus" },
              { label: "Grafana" },
            ],
          }}
          caption="The Docker Compose setup. Least-connections sends the slow worker less."
        />
      );

    case "flappy-bc-ppo": {
      const clip = project.clip!;
      return (
        <figure className="proj-panel proj-clip">
          <div className="flappy-plate">
            <picture>
              <source
                media="(prefers-reduced-motion: reduce)"
                srcSet={`${import.meta.env.BASE_URL}${clip.still}`}
              />
              <img
                src={`${import.meta.env.BASE_URL}${clip.src}`}
                alt={clip.alt}
                loading="lazy"
                decoding="async"
              />
            </picture>
            <FlappyChart />
          </div>
          <figcaption className="proj-caption">
            The trained agent, and both runs over the first 500k steps.
          </figcaption>
        </figure>
      );
    }
  }

  const clip = project.clip;
  if (!clip) return null;
  return (
    <figure className="proj-panel proj-clip">
      <picture>
        <source
          media="(prefers-reduced-motion: reduce)"
          srcSet={`${import.meta.env.BASE_URL}${clip.still}`}
        />
        <img
          src={`${import.meta.env.BASE_URL}${clip.src}`}
          alt={clip.alt}
          loading="lazy"
          decoding="async"
        />
      </picture>
      {clip.caption && (
        <figcaption className="proj-caption">{clip.caption}</figcaption>
      )}
    </figure>
  );
}

/** GitHub's mark, so the button reads as GitHub at a glance. */
function GitHubMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="currentColor"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
