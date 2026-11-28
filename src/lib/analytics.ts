/* Google Analytics 4, loaded by hand so the site keeps no extra dependency.

   GA already reports, with no code here: where a visitor came from
   (Acquisition → Traffic acquisition: referrer, or utm_* tags on the link)
   and where they are (Demographics: country, region, city).

   This file adds what GA cannot see on its own:
   - page views for the hash routes. The site is one document, so GA would
     otherwise count every dossier and the record page as the front page.
   - a `ui_click` event for every link and button, so a report can rank
     what gets clicked and show what never does.
   - a `scroll` event when a visitor reaches the bottom of a page. GA's own
     scroll tracking fires once per document load, so it would miss every
     dossier opened from the front page.

   Enhanced measurement should be off for the web stream in GA (Admin →
   Data streams), or its history-based page views double-count these.

   Tracking is off in `vite dev`, on localhost, and in any browser that has
   opened the site once with `?notrack` (undo with `?track`), so your own
   visits stay out of the numbers. */

/** The GA4 measurement ID, "G-" plus ten characters. Not a secret: it ships
    in the page of every site that uses GA. Empty turns tracking off. */
const GA_ID = "G-SYMEX4FFXS";

const OPT_OUT_KEY = "ga-optout";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let lastPath: string | null = null;
let scrolledPath: string | null = null;

function optedOut(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("notrack")) localStorage.setItem(OPT_OUT_KEY, "1");
    if (params.has("track")) localStorage.removeItem(OPT_OUT_KEY);
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

function isLocal(): boolean {
  const h = window.location.hostname;
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "";
}

/** The route as a path: "#/projects/doodle" → "/projects/doodle". In-page
    anchors such as "#projects" are the front page, "/". */
function routePath(): string {
  const hash = window.location.hash.replace(/^#/, "");
  return hash.startsWith("/") ? hash.replace(/\/+$/, "") || "/" : "/";
}

function trackPage() {
  const path = routePath();
  if (path === lastPath) return;
  lastPath = path;
  scrolledPath = null;
  const { origin, pathname, search } = window.location;
  window.gtag?.("event", "page_view", {
    // The route folded into the path, e.g. /portfolio/projects/doodle, so
    // GA's page reports list each page. The query stays, because that is
    // where GA reads utm_source and friends from on the first view.
    page_location: `${origin}${pathname.replace(/\/$/, "")}${path === "/" ? "/" : path}${search}`,
    page_title: document.title,
  });
}

/** Sends `scroll` once per page view, at 90% down: GA's own threshold,
    so its built-in reports read it. A page that fits on one screen has
    nothing to scroll and sends nothing. */
function onScroll() {
  const path = routePath();
  if (path === scrolledPath) return;
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  if (max <= 0 || window.scrollY / max < 0.9) return;
  scrolledPath = path;
  window.gtag?.("event", "scroll", { percent_scrolled: 90, page_path: path });
}

/** Visible text only: skips aria-hidden glyphs like the link arrows. */
function visibleText(el: Element): string {
  let out = "";
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) out += n.textContent ?? "";
    else if (
      n instanceof Element &&
      n.getAttribute("aria-hidden") !== "true"
    )
      out += " " + visibleText(n);
  });
  return out;
}

function label(el: HTMLElement): string {
  const named =
    el.dataset.track ||
    el.getAttribute("aria-label") ||
    visibleText(el) ||
    el.getAttribute("title") ||
    "";
  return named.replace(/\s+/g, " ").trim().slice(0, 100);
}

function onClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest<HTMLElement>(
    "a, button, [role='link'], [role='button'], [data-track]",
  );
  if (!el) return;

  const href = el instanceof HTMLAnchorElement ? el.href : "";
  let linkType = "button";
  if (href) {
    const url = new URL(href);
    linkType =
      url.protocol === "mailto:"
        ? "email"
        : url.host === window.location.host
          ? "internal"
          : "outbound";
  } else if (el.getAttribute("role") === "link") {
    linkType = "link";
  }

  window.gtag?.("event", "ui_click", {
    link_text: label(el),
    link_url: href || undefined,
    link_type: linkType,
    // Where on the page: "nav", or the nearest section with an id (top,
    // projects, experience...), to tell apart two links with the same
    // text, like each card's "Code". #root is the app mount, not a section.
    section: el.closest("nav")
      ? "nav"
      : el.closest("[id]:not(#root)")?.id || undefined,
    page_path: routePath(),
  });
}

/** Call once, before the first render. */
export function initAnalytics() {
  if (!GA_ID || !import.meta.env.PROD || isLocal() || optedOut()) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  // Page views are sent by trackPage, so the hash routes count separately.
  window.gtag("config", GA_ID, { send_page_view: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  trackPage();
  window.addEventListener("hashchange", trackPage);
  // Capture phase, so a handler that stops propagation can't hide a click.
  document.addEventListener("click", onClick, true);
  window.addEventListener("scroll", onScroll, { passive: true });
}
