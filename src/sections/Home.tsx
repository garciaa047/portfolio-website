import React from "react";
import { Button } from "../components/Button";
import { CornerMarks } from "../components/Decor";
import { EmailLink } from "../components/EmailLink";
import { LinkArrow } from "../components/LinkArrow";
import { penned } from "../components/Pen";
import { Tag } from "../components/Tag";
import { TypeLabel, TypesetTitle } from "../components/Typeset";
import { PandaReel } from "../components/exhibits/PandaReel";
import { useLiveDoodle } from "../components/exhibits/useLiveDoodle";
import { experience, profile, projects, type Project } from "../data";

/** Width of an exhibit's figure: the drawing tray's outer size, so the
    footage and the tray line up down the page. */
const FIGURE_WIDTH = 326;

/**
 * Home: the whole front page as one sheet. Who I am and where I've worked
 * on the left; on the right the two projects as working exhibits, the
 * trained policy on film and the classifier ready to be drawn on. Built
 * to fit a laptop screen, so nothing important sits below a scroll. The
 * long-form material lives on each project's dossier.
 */
export function Home({ theme }: { theme: "light" | "dark" }) {
  return (
    <>
      <main className="home">
        {/* Graph-paper backdrop, faded toward the edges. */}
        <div
          className="texture-backdrop wire-grid fade-radial"
          style={{
            ["--fade-x" as string]: "28%",
            ["--fade-y" as string]: "30%",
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
                  caption="Trained policy, real footage"
                  figure={
                    <PandaReel
                      width={FIGURE_WIDTH}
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
    </>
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
            fontSize: "clamp(3.25rem, 6.2vw, 5.75rem)",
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
        className="hero-enter"
        style={{
          ["--d" as string]: "780ms",
          fontSize: "var(--text-lg)",
          color: "var(--text-soft)",
          maxWidth: "var(--measure-narrow)",
          lineHeight: "var(--leading-normal)",
        }}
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
  caption,
  delay,
  children,
}: {
  project: Project;
  /** The live figure: footage, or the drawing tray. */
  figure: React.ReactNode;
  caption: string;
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

      <figure className="exhibit-figure">
        {figure}
        <figcaption>
          {project.figNo ? `${project.figNo}. ` : ""}
          {caption}
        </figcaption>
      </figure>

      <div className="exhibit-body">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "var(--space-3)",
          }}
        >
          <span className="mono-label">No. {project.index}</span>
          {project.status && <Status>{project.status}</Status>}
        </div>

        <h2
          style={{
            fontSize: "var(--text-2xl)",
            fontWeight: "var(--weight-medium)",
          }}
        >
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

        {children ?? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "var(--space-2)",
            }}
          >
            {project.tags.slice(0, 5).map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "var(--space-3) var(--space-5)",
            paddingTop: "var(--space-3)",
            borderTop: "var(--border-hair)",
          }}
        >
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
  const { tray, verdict, failed } = useLiveDoodle(theme);
  const still =
    theme === "dark" && project.stillDark ? project.stillDark : project.still;

  return (
    <Exhibit
      project={project}
      delay={delay}
      caption={
        failed ? (project.figCaption ?? "") : "The real weights. Draw on it."
      }
      figure={
        failed && still ? (
          <img
            src={`${import.meta.env.BASE_URL}${still}`}
            alt={project.stillAlt ?? ""}
            style={{ display: "block", width: FIGURE_WIDTH, height: "auto" }}
          />
        ) : (
          tray
        )
      }
    >
      {/* A fixed floor, so the text doesn't jump when the bars appear. */}
      <div style={{ minHeight: 148 }}>{verdict}</div>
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
/* Experience: one line per post; the detail opens on request.         */

function ExperienceList() {
  return (
    <section
      id="experience"
      className="home-exp hero-enter"
      style={{ ["--d" as string]: "1260ms" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-3)",
          marginBottom: "var(--space-2)",
        }}
      >
        <h2 className="mono-label">Experience</h2>
        <span
          aria-hidden="true"
          style={{ flex: 1, height: 1, background: "var(--line-hair)" }}
        />
      </div>

      {experience.map((item) => (
        <details key={`${item.org}-${item.period}`} className="exp-row">
          <summary>
            <span className="exp-head">
              <span className="exp-meta">
                {item.period} · {item.org}
              </span>
              <span className="exp-role">
                {item.role}
                {item.current && (
                  <span
                    className="pulse-dot"
                    role="img"
                    aria-label="Current position"
                    style={{ marginLeft: "var(--space-3)" }}
                  />
                )}
              </span>
            </span>
            <span className="exp-plus" aria-hidden="true">
              +
            </span>
          </summary>
          <p>{item.detail}</p>
        </details>
      ))}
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
