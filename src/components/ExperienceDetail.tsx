import type React from "react";
import type { ExperienceItem } from "../data";

/**
 * ExperienceDetail: one role's description, set the way the résumé sets
 * it: bullets with the key result in bold. Used by the front page's
 * experience list and by the Experience page. Styles are in app.css (.exp-detail).
 */
export function ExperienceDetail({
  item,
  limit,
  moreHref,
}: {
  item: ExperienceItem;
  /** Show only the first this-many bullets (the front page's cut). */
  limit?: number;
  /** Where the full description is read, linked as "View more". With it
      set, the last bullet is also cut to two lines with an ellipsis. */
  moreHref?: string;
}) {
  const shown = limit ? item.bullets.slice(0, limit) : item.bullets;
  return (
    <div className="exp-detail">
      <ul className="exp-bullets">
        {shown.map((b, i) => (
          <li key={i}>
            {/* The clamp sits on an inner span so the li keeps its
                bullet marker (line-clamp needs display: -webkit-box). */}
            <span
              className={
                moreHref && i === shown.length - 1 ? "exp-clamp" : undefined
              }
            >
              {emphasize(b.text, b.bold)}
            </span>
          </li>
        ))}
      </ul>
      {moreHref && (
        <a className="exp-more" href={moreHref}>
          View more…
        </a>
      )}
    </div>
  );
}

/** The text with its bold phrases set in <strong>. A phrase missing
    from the text is skipped, so a wording change can't break the page. */
function emphasize(text: string, bold?: string | string[]) {
  const phrases = (Array.isArray(bold) ? bold : bold ? [bold] : [])
    .map((p) => ({ p, at: text.indexOf(p) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at);
  if (phrases.length === 0) return text;
  const out: React.ReactNode[] = [];
  let from = 0;
  for (const { p, at } of phrases) {
    if (at < from) continue; // overlaps the one before
    out.push(text.slice(from, at), <strong key={at}>{p}</strong>);
    from = at + p.length;
  }
  out.push(text.slice(from));
  return <>{out}</>;
}
