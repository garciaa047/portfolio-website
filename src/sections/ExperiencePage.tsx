import React from "react";
import { ExperienceDetail } from "../components/ExperienceDetail";
import { Page } from "../components/Page";
import { Rail } from "../components/Rail";
import { Tag } from "../components/Tag";
import { education, experience, experienceId, skills, type Logo } from "../data";
import { parseMonth, periodLabel, thisMonth, toSpans } from "../lib/timeline";

/**
 * ExperiencePage: every role in full, reached from the nav at
 * #/experience. #/experience/<id> (the front page's "View more") opens
 * the page at that role. The résumé's PDF sits at the end of the
 * title's line.
 *
 * One row per role: in a narrow left column the org's banner, the dates
 * and how long the role ran, with Current or Incoming worked out from
 * today's date; on the right the role and org, the résumé's bullets, and
 * the stack as one quiet line. Education and skills follow, in the
 * résumé's order. A rail down the left edge, as on Projects, marks the
 * row in view and jumps to any of them. Styles are in app.css (.xp-*).
 */
export function ExperiencePage({ focus }: { focus?: string }) {
  const now = thisMonth();
  // Newest first, as the résumé reads.
  const roles = React.useMemo(() => toSpans(experience, now).reverse(), [now]);

  const firstScroll = React.useRef(true);
  React.useEffect(() => {
    const first = firstScroll.current;
    firstScroll.current = false;
    // A role's id, or a section's: #/experience/education.
    const el = focus
      ? (document.getElementById(`role-${focus}`) ??
        document.getElementById(focus))
      : null;
    if (el) {
      el.scrollIntoView({ behavior: first ? "instant" : "smooth" });
    } else if (first) {
      // Instant, so the page turn opens at the top.
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [focus]);

  const [eduFrom, eduTo] = education.period.split(/\s+to\s+/);
  const eduSpan = { start: parseMonth(eduFrom), end: parseMonth(eduTo) + 1 };

  const rail = [
    ...roles.map(({ item, start }) => ({
      target: `role-${experienceId(item)}`,
      href: `#/experience/${experienceId(item)}`,
      num: String(Math.floor(start / 12)),
      name: item.short,
    })),
    {
      target: "education",
      href: "#/experience/education",
      // Not a year: a start year would read out of order after the roles.
      num: "Edu",
      name: "TMU",
    },
  ];

  return (
    <Page
      title="Experience"
      compact
      narrow
      actions={
        <a
          className="proj-btn"
          href={`${import.meta.env.BASE_URL}resume.pdf`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <DownloadMark />
          Résumé (PDF)
        </a>
      }
    >
      <Rail label="All roles" items={rail} />

      <ol className="xp-list">
        {roles.map((span) => {
          const { item, tense } = span;
          const id = experienceId(item);
          return (
            <li key={id} id={`role-${id}`} className="xp-entry">
              <div className="xp-meta">
                {item.logo && <LogoTile logo={item.logo} org={item.org} />}
                <span className="xp-dates">
                  <span>{periodLabel(span)}</span>
                  <span className="xp-length">{lengthLabel(span.months)}</span>
                  {tense === "present" && (
                    <span className="xp-tense is-present">
                      <span className="pulse-dot" aria-hidden="true" />
                      Current
                    </span>
                  )}
                  {tense === "future" && (
                    <span className="xp-tense">Incoming</span>
                  )}
                </span>
              </div>

              <div className="xp-body">
                <h2>
                  {item.role}
                  <span className="xp-org"> · {item.org}</span>
                </h2>
                <ExperienceDetail item={item} />
                {item.stack && (
                  <p className="xp-stack">{item.stack.join(" · ")}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <section id="education" className="xp-section" aria-labelledby="education-head">
        <h2 id="education-head" className="mono-label">
          Education
        </h2>
        <div className="xp-entry">
          <div className="xp-meta">
            <LogoTile logo={education.logo} org={education.school} />
            <span className="xp-dates">
              <span>{periodLabel(eduSpan)}</span>
            </span>
          </div>
          <div className="xp-body">
            <h2>
              {education.degree}
              <span className="xp-org"> · {education.school}</span>
            </h2>
            {/* The project cards' figures, for the same quick read. */}
            <dl className="proj-metrics xp-metrics">
              {education.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
            <div className="exp-detail">
              <ul className="exp-bullets">
                {education.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="skills" className="xp-section" aria-labelledby="skills-head">
        <h2 id="skills-head" className="mono-label">
          Skills
        </h2>
        <dl className="xp-skills">
          {skills.map((group) => (
            <div key={group.title} className="xp-entry">
              <dt className="xp-meta">{group.title}</dt>
              <dd>
                {group.skills.map((s) => (
                  <Tag key={s}>{s}</Tag>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </Page>
  );
}

/** The org's banner on a paper tile, or on the banner's own colour.
    A bitmap banner is exported at the tile's exact size, with an @2x
    copy beside it for sharp screens: left to the browser, a big
    downscale blurs small type. */
function LogoTile({ logo, org }: { logo: Logo; org: string }) {
  const base = import.meta.env.BASE_URL;
  const x2 = /\.webp$/.test(logo.src)
    ? `${base}${logo.src.replace(/\.webp$/, "@2x.webp")} 2x`
    : undefined;
  return (
    <span
      className={`xp-logo${logo.ground ? " is-fill" : ""}`}
      style={logo.ground ? { background: logo.ground } : undefined}
    >
      <img
        src={`${base}${logo.src}`}
        srcSet={x2}
        alt={`${org} logo`}
        width={168}
        height={64}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}

/** "8 months", "1 year", "1 year 4 months". */
function lengthLabel(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const mo = m ? `${m} month${m === 1 ? "" : "s"}` : "";
  const yr = y ? `${y} year${y === 1 ? "" : "s"}` : "";
  return [yr, mo].filter(Boolean).join(" ");
}

/** A small down arrow into a tray. */
function DownloadMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" />
    </svg>
  );
}
