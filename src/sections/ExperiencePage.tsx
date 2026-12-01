import React from "react";
import { CornerMarks } from "../components/Decor";
import { ExperienceDetail } from "../components/ExperienceDetail";
import { Reveal, fxDelay } from "../components/Reveal";
import { SectionHeader } from "../components/SectionHeader";
import { experience, experienceId } from "../data";
import {
  lengthLabel,
  monthLabel,
  thisMonth,
  toSpans,
  type Span,
  type Tense,
} from "../lib/timeline";

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];

const TENSE: Record<Tense, string> = {
  past: "Completed",
  present: "Current",
  future: "Incoming",
};

/**
 * ExperiencePage: a chart of employment, after Joseph Priestley's Chart
 * of Biography (1765), which drew each life as a line at its true length
 * against a scale of years.
 *
 * Every role is a dimension line, the kind a technical drawing uses to
 * give a length, drawn to scale on a ruler of months, one lane per role.
 * The lanes rise with time, so the chart climbs as the career does:
 * the first post sits lowest on the left, the latest highest on the
 * right. Served posts are inked, the current one is red with its line
 * solid up to today and dashed after, and a post not yet started is
 * dashed. A red rule marks today. Tenses come from the dates, so the
 * chart moves on by itself.
 *
 * Below the chart, the register: each role in full, newest first, with
 * the résumé's bullets. Lanes and entries light each other on hover, and
 * a lane links to its entry. #/experience/<id> opens the page there.
 */
export function ExperiencePage({ focus }: { focus?: string }) {
  const now = thisMonth();
  const spans = React.useMemo(() => toSpans(experience, now), [now]);
  const [hover, setHover] = React.useState<string | null>(null);
  const hot = hover ?? focus ?? null;

  const firstScroll = React.useRef(true);
  React.useEffect(() => {
    const first = firstScroll.current;
    firstScroll.current = false;
    const el = focus ? document.getElementById(`role-${focus}`) : null;
    if (el) {
      // Instant on arrival, so the page turn opens on the role; smooth
      // when a lane is clicked from the chart above.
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
        <SectionHeader
          index="02"
          eyebrow="A chart of employment"
          title="Experience"
          lede="Each post drawn to its true length on a scale of months, one lane apiece, climbing as time goes on."
        />

        <Chart spans={spans} now={now} hot={hot} onHover={setHover} />

        <Register spans={spans} hot={hot} onHover={setHover} />
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The chart.                                                          */

function Chart({
  spans,
  now,
  hot,
  onHover,
}: {
  spans: Span[];
  now: number;
  hot: string | null;
  onHover: (id: string | null) => void;
}) {
  // The scale runs whole years: from the January of the first post to
  // the January after the last month shown (or today, if later).
  const from = Math.floor(spans[0].start / 12) * 12;
  const last = Math.max(...spans.map((s) => s.end), now + 1);
  const to = Math.ceil(last / 12) * 12;
  const total = to - from;
  const pct = (t: number) => ((t - from) / total) * 100;

  const years: number[] = [];
  for (let t = from; t < to; t += 12) years.push(t / 12);

  // Newest lane on top: the chart climbs left to right.
  const lanes = spans.map((s, i) => ({ s, i })).reverse();
  const nowShown = now >= from && now < to;

  return (
    <Reveal as="aside" className="emp-chart" aria-label="Chart of roles over time">
      <CornerMarks opacity={0.3} />

      <div className="emp-scroll">
        <div
          className="emp-plot"
          style={{ ["--months" as string]: total }}
        >
          {/* Year columns: a hairline at each January, alternate years
              faintly shaded, labelled in the ruler. Only the first and
              last carry the century, as old charts did. */}
          {years.map((y, k) => (
            <div
              key={y}
              className={`emp-year${k % 2 ? " is-shaded" : ""}`}
              style={{ left: `${pct(y * 12)}%`, width: `${(12 / total) * 100}%` }}
              aria-hidden="true"
            >
              <span className="emp-year-label">
                {k === 0 || k === years.length - 1 ? y : `’${String(y).slice(2)}`}
              </span>
            </div>
          ))}

          <div className="emp-ruler" aria-hidden="true" />

          {nowShown && (
            <div
              className="emp-now fx-fade"
              style={{
                left: `${pct(now + 0.5)}%`,
                ...fxDelay(400 + spans.length * 260),
              }}
              aria-hidden="true"
            >
              <span className="emp-now-label">Today · {monthLabel(now)}</span>
            </div>
          )}

          <div className="emp-lanes">
            {lanes.map(({ s, i }) => {
              const id = experienceId(s.item);
              const left = pct(s.start);
              const width = pct(s.end) - left;
              // How much of the line is served: all of a past post, up to
              // today for the current one, none of an incoming one.
              const served =
                s.tense === "past"
                  ? 100
                  : s.tense === "future"
                    ? 0
                    : ((now + 0.5 - s.start) / s.months) * 100;
              // Late in the scale, the label hangs left from the line's
              // end so it stays on the chart.
              const flip = left > 58;
              const delay = 200 + i * 260;

              return (
                <a
                  key={id}
                  href={`#/experience/${id}`}
                  className={`emp-lane is-${s.tense}${hot === id ? " is-hot" : ""}`}
                  onMouseEnter={() => onHover(id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(id)}
                  onBlur={() => onHover(null)}
                  aria-label={`${s.item.role}, ${s.item.org}, ${s.item.period}`}
                >
                  <span
                    className="emp-bar"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <span
                      className={`emp-label fx-up${flip ? " is-flipped" : ""}`}
                      style={fxDelay(delay + 200)}
                    >
                      <span className="emp-num">{ROMAN[i]}</span>
                      <span className="emp-role">{s.item.role}</span>
                      <span className="emp-org">{s.item.org}</span>
                    </span>

                    <span className="emp-line">
                      {served > 0 && (
                        <span
                          className="emp-ink fx-rule"
                          style={{ width: `${served}%`, ...fxDelay(delay) }}
                        />
                      )}
                      {served < 100 && (
                        <span
                          className="emp-pencil fx-fade"
                          style={{
                            left: `${served}%`,
                            width: `${100 - served}%`,
                            ...fxDelay(delay + 300),
                          }}
                        />
                      )}
                    </span>

                    <span className="emp-length fx-fade" style={fxDelay(delay + 300)}>
                      {lengthLabel(s.months)}
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="emp-legend">
        <span>
          <span className="emp-key is-past" aria-hidden="true" /> Completed
        </span>
        <span>
          <span className="emp-key is-present" aria-hidden="true" /> Current
        </span>
        <span>
          <span className="emp-key is-future" aria-hidden="true" /> Incoming
        </span>
        <span className="emp-legend-note">
          After Priestley’s <i>Chart of Biography</i>, 1765
        </span>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* The register: every role in full, newest first.                    */

function Register({
  spans,
  hot,
  onHover,
}: {
  spans: Span[];
  hot: string | null;
  onHover: (id: string | null) => void;
}) {
  const entries = spans.map((s, i) => ({ s, i })).reverse();

  return (
    <section className="emp-register" aria-label="Roles in full">
      <h2 className="mono-label">The register</h2>
      <ol>
        {entries.map(({ s, i }) => {
          const id = experienceId(s.item);
          return (
            <li
              key={id}
              id={`role-${id}`}
              className={`emp-entry is-${s.tense}${hot === id ? " is-hot" : ""}`}
              onMouseEnter={() => onHover(id)}
              onMouseLeave={() => onHover(null)}
            >
              <div className="emp-entry-meta">
                <span className="emp-num">{ROMAN[i]}</span>
                <span>{s.item.period}</span>
                <span className="emp-entry-tense">
                  {s.tense === "present" && <span className="pulse-dot" />}
                  {TENSE[s.tense]} · {lengthLabel(s.months)}
                </span>
              </div>
              <div className="emp-entry-body">
                <span className="mono-label">{s.item.org}</span>
                <h3>{s.item.role}</h3>
                <ExperienceDetail item={s.item} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
