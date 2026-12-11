import React from "react";
import { ExperienceDetail } from "../components/ExperienceDetail";
import { Page } from "../components/Page";
import { education, experience, experienceId, skills } from "../data";
import { parseMonth, periodLabel, thisMonth, toSpans } from "../lib/timeline";

/**
 * ExperiencePage: every role in full, reached from the nav at
 * #/experience. #/experience/<id> (the front page's "View more") opens
 * the page at that role.
 *
 * One row per role: the dates in a narrow left column, with Current or
 * Incoming worked out from today's date; on the right the role and org,
 * the résumé's bullets, and the stack as one quiet line. Education and
 * skills follow, in the résumé's order. Styles are in app.css (.xp-*).
 */
export function ExperiencePage({ focus }: { focus?: string }) {
  const now = thisMonth();
  // Newest first, as the résumé reads.
  const roles = React.useMemo(() => toSpans(experience, now).reverse(), [now]);

  const firstScroll = React.useRef(true);
  React.useEffect(() => {
    const first = firstScroll.current;
    firstScroll.current = false;
    const el = focus ? document.getElementById(`role-${focus}`) : null;
    if (el) {
      el.scrollIntoView({ behavior: first ? "instant" : "smooth" });
    } else if (first) {
      // Instant, so the page turn opens at the top.
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [focus]);

  const [eduFrom, eduTo] = education.period.split(/\s+to\s+/);
  const eduSpan = { start: parseMonth(eduFrom), end: parseMonth(eduTo) + 1 };

  return (
    <Page title="Experience" lede="Where I've worked so far, most recent first.">
      <ol className="xp-list">
        {roles.map((span) => {
          const { item, tense } = span;
          const id = experienceId(item);
          return (
            <li key={id} id={`role-${id}`} className="xp-entry">
              <div className="xp-meta">
                <span>{periodLabel(span)}</span>
                {tense === "present" && (
                  <span className="xp-tense is-present">
                    <span className="pulse-dot" aria-hidden="true" />
                    Current
                  </span>
                )}
                {tense === "future" && (
                  <span className="xp-tense">Incoming</span>
                )}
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

      <section className="xp-section" aria-labelledby="education">
        <h2 id="education" className="mono-label">
          Education
        </h2>
        <div className="xp-entry">
          <div className="xp-meta">
            <span>{periodLabel(eduSpan)}</span>
          </div>
          <div className="xp-body">
            <h2>
              {education.degree}
              <span className="xp-org"> · {education.school}</span>
            </h2>
            <div className="exp-detail">
              <ul className="exp-bullets">
                <li>cGPA {education.gpa}</li>
                {education.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="xp-section" aria-labelledby="skills">
        <h2 id="skills" className="mono-label">
          Skills
        </h2>
        <dl className="xp-skills">
          {skills.map((group) => (
            <div key={group.title} className="xp-entry">
              <dt className="xp-meta">{group.title}</dt>
              <dd>{group.skills.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Page>
  );
}
