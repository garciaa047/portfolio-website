import React from "react";
import { Button } from "../components/Button";
import { CornerMarks } from "../components/Decor";
import { EmailLink } from "../components/EmailLink";
import { ExperienceDetail } from "../components/ExperienceDetail";
import { LinkArrow } from "../components/LinkArrow";
import { penned } from "../components/Pen";
import { TypeLabel, TypesetTitle } from "../components/Typeset";
import { PandaReel } from "../components/exhibits/PandaReel";
import { useLiveDoodle } from "../components/exhibits/useLiveDoodle";
import {
  experience,
  experienceId,
  profile,
  projects,
  type Project,
} from "../data";

/** The drawing surface's width. Set in app.css so it can track the
    window: the front page is sized to fit one screen. */
const TRAY = "var(--tray)";
/** Footage takes the tray's outer width, so the two figures line up. */
const REEL = "calc(var(--tray) + 26px)";

/**
 * Home: the whole front page as one sheet, sized to fit a single screen
 * on a laptop or desktop so there is nothing to scroll. Who I am and
 * where I've worked on the left; on the right the two projects as working
 * exhibits, the trained policy on film and the classifier ready to be
 * drawn on. The long-form material lives on each project's dossier. On
 * narrower screens it becomes an ordinary scrolling column.
 */
export function Home({ theme }: { theme: "light" | "dark" }) {
  return (
    <div className="home-shell">
      <main className="home">
        {/* Graph-paper backdrop, faded toward the edges. */}
        <div
          className="texture-backdrop wire-grid fade-radial"
          style={{
            ["--fade-x" as string]: "28%",
            ["--fade-y" as string]: "32%",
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

          <ExperienceList />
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
            /* One line: "Anthony Garcia" sets about 6.2em wide, so
               15.5cqi keeps it inside the column at any width. */
            fontSize: "clamp(2.25rem, min(15.5cqi, 8.5vh), 5.25rem)",
            whiteSpace: "nowrap",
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
          tray
        )
      }
    >
      <div className="exhibit-verdict">{verdict}</div>
    </Exhibit>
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
/* Experience: one row per post, newest first. Each row is a button
   that opens its description underneath; one open at a time.          */

function ExperienceList() {
  const [open, setOpen] = React.useState<number | null>(null);

  return (
    <section
      id="experience"
      className="home-exp hero-enter"
      style={{ ["--d" as string]: "1260ms" }}
    >
      <div className="exp-heading">
        <h2 className="mono-label">Experience</h2>
        <span aria-hidden="true" className="exp-rule" />
        <span className="exp-hint">select a role for the details</span>
      </div>

      {/* With a role open, the others fold to one line each, which pays
          for the open description so the sheet keeps its height. */}
      <div className={`exp-list${open !== null ? " has-open" : ""}`}>
        {experience.map((item, i) => {
          const isOpen = open === i;
          return (
            <div
              key={`${item.org}-${item.period}`}
              className={`job${isOpen ? " is-open" : ""}`}
            >
              <button
                type="button"
                className={`job-button${isOpen ? " is-open" : ""}`}
                aria-expanded={isOpen}
                aria-controls={`job-note-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span className="job-head">
                  <span className="job-meta">
                    <span>{item.period}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.org}</span>
                    {item.current && (
                      <span
                        className="pulse-dot"
                        role="img"
                        aria-label="Current position"
                      />
                    )}
                  </span>
                  <span className="job-role">{item.role}</span>
                  {/* The folded row's only trace of the org. */}
                  <span className="job-org-short" aria-hidden="true">
                    {item.org}
                  </span>
                </span>
                <span className="job-more">
                  {isOpen ? "Close" : "Details"}
                  <span className="job-plus" aria-hidden="true">
                    +
                  </span>
                </span>
              </button>

              {/* Always in the page, shown by CSS: open on click here,
                  and laid out in full where the sheet runs to a second
                  screen (see app.css). */}
              <div
                id={`job-note-${i}`}
                className={`job-note${isOpen ? " is-open" : ""}`}
              >
                {/* The first two bullets; the rest are on the
                    Experience page, opened at this role. */}
                <ExperienceDetail
                  item={item}
                  limit={2}
                  moreHref={`#/experience/${experienceId(item)}`}
                />
              </div>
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
