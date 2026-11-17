import React from "react";
import { Button } from "../components/Button";
import { CornerMarks } from "../components/Decor";
import { EmailLink } from "../components/EmailLink";
import { LinkArrow } from "../components/LinkArrow";
import { penned } from "../components/Pen";
import { TypeLabel, TypesetTitle } from "../components/Typeset";
import { PandaReel } from "../components/exhibits/PandaReel";
import { useLiveDoodle } from "../components/exhibits/useLiveDoodle";
import { experience, profile, projects, type Project } from "../data";

/** The drawing surface's width. Set in app.css so it can track the
    viewport: the front page is sized to fit one screen. */
const TRAY = "var(--tray)";
/** Footage is sized to stand level with the tray beside it. */
const REEL = "min(100%, calc((var(--tray) + 26px) * 4 / 3))";

/**
 * Home: the whole front page as one sheet, sized to fit a single screen
 * on a laptop or desktop so there is nothing to scroll. Who I am on the
 * left; the two projects as working exhibits, the trained policy on film
 * and the classifier ready to be drawn on; experience as a strip along
 * the bottom. The long-form material lives on each project's dossier.
 * On narrower screens it becomes an ordinary scrolling column.
 */
export function Home({ theme }: { theme: "light" | "dark" }) {
  return (
    <div className="home-shell">
      <main className="home">
        {/* Graph-paper backdrop, faded toward the edges. */}
        <div
          className="texture-backdrop wire-grid fade-radial"
          style={{
            ["--fade-x" as string]: "22%",
            ["--fade-y" as string]: "34%",
          }}
        />

        <div className="home-grid">
          <Identity />

          <section
            id="projects"
            className="home-plates"
            aria-label="Projects"
          >
            {projects.map((p, i) =>
              p.slug === "doodle-classifier" ? (
                <DoodleExhibit
                  key={p.slug}
                  project={p}
                  theme={theme}
                  delay={520 + i * 160}
                />
              ) : (
                <Exhibit
                  key={p.slug}
                  project={p}
                  delay={520 + i * 160}
                  kind="real footage"
                  figure={
                    <PandaReel
                      width={REEL}
                      still={p.still}
                      stillAlt={p.stillAlt}
                    />
                  }
                />
              ),
            )}
          </section>

          <ExperienceStrip />
        </div>
      </main>

      <Colophon />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Identity: the title block.                                          */

function Identity() {
  return (
    <header id="top" className="home-id">
      <TypeLabel text={profile.role} startDelay={150} />

      <div>
        <TypesetTitle
          text={profile.name}
          style={{
            fontSize: "clamp(2.75rem, min(6vw, 9vh), 5.5rem)",
            fontWeight: "var(--weight-medium)",
            letterSpacing: "var(--tracking-display)",
            lineHeight: 0.98,
          }}
        />
        {/* The pen stroke beneath the name. */}
        <span
          className="hero-flourish"
          aria-hidden="true"
          style={{
            display: "block",
            width: 88,
            height: 3,
            marginTop: "var(--space-4)",
            background: "var(--annotation)",
            transform: "rotate(-0.6deg)",
            transformOrigin: "0 50%",
            borderRadius: 1,
          }}
        />
      </div>

      <p
        className="home-tagline hero-enter"
        style={{ ["--d" as string]: "780ms" }}
      >
        {profile.tagline}
      </p>

      <div
        className="hero-enter"
        style={{
          ["--d" as string]: "940ms",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "var(--space-2) var(--space-3)",
        }}
      >
        <Meta>{profile.university}</Meta>
        <Sep />
        <Meta>{profile.standing}</Meta>
        <Sep />
        <Meta>GPA {profile.gpa}</Meta>
      </div>

      <div
        className="hero-enter"
        style={{
          ["--d" as string]: "1100ms",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-4) var(--space-5)",
          flexWrap: "wrap",
        }}
      >
        <Button
          onClick={() =>
            window.open(
              `${import.meta.env.BASE_URL}resume.pdf`,
              "_blank",
              "noopener",
            )
          }
        >
          View résumé
        </Button>
        <EmailLink direction="up-right">Email</EmailLink>
        {profile.links.map((l) => (
          <LinkArrow
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            direction="up-right"
          >
            {l.label}
          </LinkArrow>
        ))}
      </div>
    </header>
  );
}

function Meta({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "var(--label-sm)",
        letterSpacing: "var(--tracking-mono)",
        textTransform: "uppercase",
        color: "var(--text-muted)",
      }}
    >
      {children}
    </span>
  );
}

function Sep() {
  return (
    <span aria-hidden="true" style={{ color: "var(--text-faint)" }}>
      /
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Exhibits: each project as a working figure beside a short abstract. */

function Exhibit({
  project,
  figure,
  kind,
  delay,
  children,
}: {
  project: Project;
  /** The live figure: footage, or the drawing tray. */
  figure: React.ReactNode;
  /** What the figure is, beside the number: "real footage", "live demo". */
  kind: string;
  /** Entrance delay in ms. */
  delay: number;
  /** Set between the abstract and the links, e.g. the live verdict. */
  children?: React.ReactNode;
}) {
  const href = `#/projects/${project.slug}`;
  return (
    <article
      className="exhibit hero-enter"
      style={{ ["--d" as string]: `${delay}ms` }}
    >
      <CornerMarks opacity={0.3} />

      <div className="exhibit-figure">{figure}</div>

      <div className="exhibit-body">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "var(--space-3)",
          }}
        >
          <span className="mono-label">
            No. {project.index} · {kind}
          </span>
          {project.status && <Status>{project.status}</Status>}
        </div>

        <h2>
          <a href={href} className="exhibit-title">
            {project.title}
          </a>
        </h2>

        <p
          style={{
            color: "var(--text-body)",
            lineHeight: "var(--leading-normal)",
          }}
        >
          {penned(project.brief ?? project.summary, project.penMark)}
        </p>

        {children}

        <div className="exhibit-links">
          <LinkArrow href={href}>Dossier</LinkArrow>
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
      </div>
    </article>
  );
}

/** The doodle classifier, playable in place: tray as figure, verdict in
    the text. If the weights can't load, the still stands in. */
function DoodleExhibit({
  project,
  theme,
  delay,
}: {
  project: Project;
  theme: "light" | "dark";
  delay: number;
}) {
  const { tray, verdict, failed } = useLiveDoodle(theme, TRAY);
  const still =
    theme === "dark" && project.stillDark ? project.stillDark : project.still;

  return (
    <Exhibit
      project={project}
      delay={delay}
      kind={failed ? "still" : "live demo"}
      figure={
        failed && still ? (
          <img
            src={`${import.meta.env.BASE_URL}${still}`}
            alt={project.stillAlt ?? ""}
            style={{ display: "block", width: "100%", height: "auto" }}
          />
        ) : (
          /* The tray, and beside it the network's running verdict. */
          <div className="doodle-bench">
            {tray}
            <div className="doodle-verdict">
              <span className="mono-label">The network says</span>
              {verdict}
            </div>
          </div>
        )
      }
    />
  );
}

/** A living status: red pulse dot and a red-ink label. */
function Status({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-2)",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--label-sm)",
        letterSpacing: "var(--tracking-label)",
        textTransform: "uppercase",
        color: "var(--annotation)",
        border: "1px solid var(--annotation-soft)",
        borderRadius: "var(--radius-sm)",
        padding: "2px var(--space-2)",
        background: "var(--annotation-faint)",
        whiteSpace: "nowrap",
      }}
    >
      <span className="pulse-dot" />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Experience: a strip of posts, newest first. Each is a button; its
   description opens in a note above it, so the page never grows.      */

function ExperienceStrip() {
  const [open, setOpen] = React.useState<number | null>(null);
  const stripRef = React.useRef<HTMLElement>(null);

  // Escape, or a click anywhere outside the strip, puts the note away.
  React.useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    const onDown = (e: PointerEvent) => {
      if (!stripRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <section
      id="experience"
      ref={stripRef}
      className="home-exp hero-enter"
      style={{ ["--d" as string]: "1100ms" }}
    >
      <div className="exp-heading">
        <h2 className="mono-label">Experience</h2>
        <span aria-hidden="true" className="exp-rule" />
        <span className="exp-hint">Select a role for the details</span>
      </div>

      <div className="exp-strip">
        {experience.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={`${item.org}-${item.period}`} className="job">
              <button
                type="button"
                className={`job-button${isOpen ? " is-open" : ""}`}
                aria-expanded={isOpen}
                aria-controls={`job-note-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span className="job-meta">
                  {item.period}
                  {item.current && (
                    <span
                      className="pulse-dot"
                      role="img"
                      aria-label="Current position"
                    />
                  )}
                </span>
                <span className="job-role">{item.role}</span>
                <span className="job-foot">
                  <span className="job-org">{item.org}</span>
                  <span className="job-more">
                    {isOpen ? "Close" : "Details"}
                    <span className="job-plus" aria-hidden="true">
                      +
                    </span>
                  </span>
                </span>
              </button>

              {/* Always in the page, shown by CSS: open on click here,
                  and laid out in full where the sheet runs to a second
                  screen (see app.css). */}
              {(
                <div
                  id={`job-note-${i}`}
                  className={`job-note${isOpen ? " is-open" : ""}`}
                  role="note"
                >
                  <CornerMarks opacity={0.3} />
                  <span className="mono-label">
                    {item.role} · {item.org}
                  </span>
                  <p>{item.detail}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Colophon: the footer, cut to a single line.                         */

function Colophon() {
  return (
    <footer className="colophon">
      <span className="mono-label">
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span className="mono-label">
        Set in EB Garamond and Space Mono · Annotated in red ink
      </span>
      <span className="mono-label">{profile.location}</span>
    </footer>
  );
}
