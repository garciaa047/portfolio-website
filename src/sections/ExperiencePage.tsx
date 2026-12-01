import React from "react";
import { ExperienceDetail } from "../components/ExperienceDetail";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import { experience, experienceId } from "../data";
import { lengthLabel, thisMonth, toSpans } from "../lib/timeline";

/**
 * ExperiencePage: every role in full, reached from the nav at
 * #/experience. The front page keeps its short list; this is where the
 * whole of each post can be read. #/experience/<id> (the front page's
 * "View more") opens the page at that role.
 *
 * Each row keeps its dates in a left margin: the period, its length,
 * and a Current or Incoming mark worked out from today's date, so the
 * page moves on by itself. On the right, the role, the résumé's lines,
 * and the stack it used. Styles are in app.css (.xp-*).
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
      // Instant, so the page turn opens at the top (see ProjectPage).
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
        <SectionHeader index="02" eyebrow="Where I've worked" title="Experience" />

        <ol className="xp-list">
          {roles.map(({ item, months, tense }) => {
            const id = experienceId(item);
            return (
              <li key={id} id={`role-${id}`} className="xp-entry">
                <div className="xp-meta">
                  <span className="xp-period">{item.period}</span>
                  <span>{lengthLabel(months)}</span>
                  {tense === "present" && (
                    <span className="xp-tense is-present">
                      <span className="pulse-dot" aria-hidden="true" />
                      Current
                    </span>
                  )}
                  {tense === "future" && (
                    <span className="xp-tense is-future">Incoming</span>
                  )}
                </div>

                <div className="xp-body">
                  <span className="mono-label">{item.org}</span>
                  <h2>{item.role}</h2>
                  <ExperienceDetail item={item} />
                  {item.stack && (
                    <div className="xp-stack" aria-label="Stack">
                      {item.stack.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
