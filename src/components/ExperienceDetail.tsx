import type { ExperienceItem } from "../data";

/**
 * ExperienceDetail: one role's description, set the way the résumé sets
 * it: an optional italic line about the product, then bullets that each
 * lead with the result in bold. Used by the front page's experience list
 * and by the Experience page. Styles are in app.css (.exp-detail).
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
      {item.intro && <p className="exp-intro">{item.intro}</p>}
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
              {b.lead && <strong>{b.lead}</strong>}
              {b.lead ? " " : ""}
              {b.text}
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
