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

export function PageArrows({ page }: { page: PageName }) {
  const at = PAGES.findIndex((p) => p.name === page);
  const prev = at > 0 ? PAGES[at - 1] : null;
  const next = at < PAGES.length - 1 ? PAGES[at + 1] : null;

  // At the foot of the page. Where the margins are narrow the arrows
  // only show here, so they never sit over the text.
  const [atEnd, setAtEnd] = React.useState(false);
  React.useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      setAtEnd(window.scrollY + window.innerHeight >= doc.scrollHeight - 8);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [page]);

  return (
    <nav
      className={`page-arrows${page === "home" ? " is-home" : ""}${
        atEnd ? " is-end" : ""
      }`}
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
