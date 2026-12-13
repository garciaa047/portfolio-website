import React from "react";

/**
 * PageArrows: a long pen-drawn arrow in each bottom corner that turns to
 * the neighbouring page, so it's plain there is more to see. The pages
 * run Landing <-> Projects <-> Experience; the two ends get one arrow.
 * Styles are in app.css (.page-arrow).
 */
const PAGES = [
  { name: "home", label: "Home", href: "#top" },
  { name: "projects", label: "Projects", href: "#/projects" },
  { name: "experience", label: "Experience", href: "#/experience" },
] as const;

export type PageName = (typeof PAGES)[number]["name"];

/** Which page the hash names, the same way App.tsx routes it. */
function pageFromHash(): PageName {
  const hash = window.location.hash;
  if (hash.startsWith("#/projects")) return "projects";
  if (hash.startsWith("#/experience") || hash.startsWith("#/record"))
    return "experience";
  return "home";
}

/** Rendered just above the footer. Wide screens pin the arrows to the
    window's bottom corners; narrower ones leave them in place, a row of
    round buttons above the footer. */
export function PageArrows() {
  const [page, setPage] = React.useState<PageName>(pageFromHash);
  React.useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const at = PAGES.findIndex((p) => p.name === page);
  const prev = at > 0 ? PAGES[at - 1] : null;
  const next = at < PAGES.length - 1 ? PAGES[at + 1] : null;

  return (
    <nav
      className={`page-arrows${page === "home" ? " is-home" : ""}`}
      aria-label="Pages"
    >
      {prev && (
        <a className="page-arrow is-prev" href={prev.href} rel="prev">
          <span className="page-arrow-label">{prev.label}</span>
          <Stroke />
        </a>
      )}
      {next && (
        <a className="page-arrow is-next" href={next.href} rel="next">
          <span className="page-arrow-label">{next.label}</span>
          <Stroke />
        </a>
      )}
    </nav>
  );
}

/** A slightly uneven shaft and an open head, drawn pointing right; the
    "previous" arrow is the same stroke mirrored in CSS. */
function Stroke() {
  return (
    <svg
      className="page-arrow-stroke"
      viewBox="0 0 120 28"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 15.5 C 30 14, 62 15.8, 112 13.2" />
      <path d="M95 3.5 L 113 13.4 L 97 24.5" />
    </svg>
  );
}
