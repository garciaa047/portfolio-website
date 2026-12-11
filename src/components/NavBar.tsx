import React from "react";
import { Globe } from "./Globe";

export interface NavItem {
  label: string;
  href: string;
}

export interface NavBarProps {
  brand: string;
  items?: NavItem[];
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

/**
 * NavBar: the fixed top bar every page shares. The globe mark and mono
 * wordmark on the left lead back to the front page; tracked mono nav
 * links and a theme toggle sit on the right. A red reading-progress rule
 * fills along its bottom edge as you move down a page that scrolls, and
 * the page you are on gets a red tick beneath its nav link.
 *
 * Its height is --nav-h (app.css), which every page clears at its top.
 */
export function NavBar({
  brand,
  items = [],
  theme,
  onToggleTheme,
}: NavBarProps) {
  const [scrolled, setScrolled] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setScrolled(window.scrollY > 8);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // The page we're on: a route link is active on its own page and the
  // pages under it, so a project card (#/projects/<slug>) lights up Projects.
  // Read on render; App re-renders this bar on every route change.
  const hash = window.location.hash;
  const isActive = (href: string) =>
    href.startsWith("#/") && (hash === href || hash.startsWith(`${href}/`));

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        borderBottom: scrolled
          ? "var(--border-hair)"
          : "1px solid transparent",
        background: scrolled
          ? "color-mix(in srgb, var(--surface-page) 82%, transparent)"
          : "transparent",
        backdropFilter: scrolled ? "blur(8px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(8px)" : "none",
        transition: "var(--t-colors)",
      }}
    >
      {/* The reading rule: red ink filling as the page is read. */}
      <span
        className="progress-rule"
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
      />

      <div
        style={{
          maxWidth: "var(--container)",
          height: "var(--nav-h)",
          margin: "0 auto",
          padding: "0 var(--gutter)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <a
          href="#top"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-3)",
          }}
        >
          <Globe size={36} graticule={false} whirl={false} detail="outline" />
          <span
            className="nav-brand-name"
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--nav-brand-size)",
              letterSpacing: "var(--tracking-label)",
              textTransform: "uppercase",
              color: "var(--text-strong)",
            }}
          >
            {brand}
          </span>
        </a>

        <div
          className="nav-right"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-6)",
          }}
        >
          <ul
            className="nav-links"
            style={{
              display: "flex",
              alignItems: "center",
              listStyle: "none",
              margin: 0,
              padding: 0,
            }}
          >
            {items.map((item) => (
              <li key={item.href}>
                <NavLink {...item} active={isActive(item.href)} />
              </li>
            ))}
          </ul>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>
    </nav>
  );
}

function NavLink({
  label,
  href,
  active,
}: NavItem & { active?: boolean }) {
  const [hover, setHover] = React.useState(false);
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      className={`nav-link${active ? " is-active" : ""}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "inline-block",
        // A taller hit area than the text, without moving the text.
        padding: "var(--space-2) 0",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--nav-link-size)",
        letterSpacing: "var(--tracking-label)",
        textTransform: "uppercase",
        color: hover ? "var(--text-strong)" : "var(--text-muted)",
        transition: "var(--t-colors)",
      }}
    >
      {label}
      <span className="nav-tick" aria-hidden="true" />
    </a>
  );
}

function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: "light" | "dark";
  onToggle: () => void;
}) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      type="button"
      onClick={onToggle}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 42,
        height: 42,
        borderRadius: "var(--radius-sm)",
        border: "var(--border-hair)",
        background: hover ? "var(--field-shade)" : "transparent",
        color: "var(--text-soft)",
        cursor: "pointer",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--text-lg)",
        lineHeight: 1,
        transition: "var(--t-colors)",
      }}
    >
      {/* Glyphs, not emoji: sun/moon as typographic marks. */}
      {theme === "light" ? "☾" : "☀"}
    </button>
  );
}
