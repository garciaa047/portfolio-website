import React from "react";
import { flushSync } from "react-dom";
import { NavBar } from "./components/NavBar";
import { Home } from "./sections/Home";
import { RecordPage } from "./sections/RecordPage";
import { ProjectPage } from "./sections/ProjectPage";
import { ProjectsPage } from "./sections/ProjectsPage";
import { ExperiencePage } from "./sections/ExperiencePage";
import { useTheme } from "./useTheme";
import { nav, profile } from "./data";
import "./app.css";

/* The marks gallery is a local working page, a catalogue of every animated
   plate used for picking figures. `src/sections/MarksPage.tsx` is kept out of
   the repo (.git/info/exclude), so it does not exist in a fresh clone.
   `import.meta.glob` resolves against whatever is on disk at build time: the
   module when the file is there, an empty map when it is not. A plain import
   would fail the build instead. When it is absent the nav entry is dropped
   and `#/marks` goes back to the home page. */
const marksModule = Object.values(
  import.meta.glob<{
    MarksPage: React.ComponentType<{
      theme: "light" | "dark";
      onToggleTheme: () => void;
    }>;
  }>("./sections/MarksPage.tsx"),
)[0];

const MarksPage = marksModule
  ? React.lazy(() =>
      marksModule().then((m) => ({ default: m.MarksPage })),
    )
  : null;

type Route =
  | { name: "home" }
  | { name: "marks" }
  | { name: "record" }
  | { name: "experience"; focus?: string }
  | { name: "projects" }
  | { name: "project"; slug: string };

function getRoute(): Route {
  const hash = window.location.hash.replace(/^#/, "");
  if (hash.startsWith("/marks"))
    return MarksPage ? { name: "marks" } : { name: "home" };
  if (hash.startsWith("/record")) return { name: "record" };
  // #/experience, or #/experience/<role id> to open the page at a role.
  const exp = hash.match(/^\/experience(?:\/([\w-]+))?/);
  if (exp) return { name: "experience", focus: exp[1] };
  const project = hash.match(/^\/projects\/([\w-]+)/);
  if (project) return { name: "project", slug: project[1] };
  if (/^\/projects\/?$/.test(hash)) return { name: "projects" };
  return { name: "home" };
}

/** Which page a route shows. Two routes with the same key are the same
    page, e.g. the front page at #top and at #experience. */
function pageKey(route: Route): string {
  return route.name === "project" ? `project/${route.slug}` : route.name;
}

function useRoute() {
  const [route, setRoute] = React.useState<Route>(getRoute);
  const pageRef = React.useRef(pageKey(route));

  React.useEffect(() => {
    const onHash = () => {
      const next = getRoute();
      const samePage = pageKey(next) === pageRef.current;
      pageRef.current = pageKey(next);

      // A change of page runs as a view transition, styled as a page
      // turn in app.css. Anchor jumps within a page, browsers without
      // the API, and reduced-motion users get the plain swap.
      const start = (
        document as Document & {
          startViewTransition?: (update: () => void) => unknown;
        }
      ).startViewTransition;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (samePage || !start || reduce) {
        setRoute(next);
        return;
      }
      // flushSync, so the new page (and its scroll-to-top effect) is in
      // the DOM before the browser takes the "after" snapshot.
      start.call(document, () => flushSync(() => setRoute(next)));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return route;
}

/** "Studies" points at the local-only gallery; hide it when it's absent. */
const navItems = MarksPage ? nav : nav.filter((i) => i.href !== "#/marks");

export function App() {
  const [theme, toggleTheme] = useTheme();
  const route = useRoute();

  // Landing on home via an in-page anchor, like "#projects" from a
  // dossier's back link. The section does not exist yet when the browser
  // tries to scroll to it, so finish the jump after render. Instant, so
  // the page turn opens on the section instead of scrolling to it.
  React.useEffect(() => {
    if (route.name !== "home") return;
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [route.name]);

  // Gallery absent, as in a fresh clone. Send the stale link home rather
  // than leaving #/marks in the address bar over the front page. Keyed on
  // the route, because arriving by hash change does not remount.
  React.useEffect(() => {
    if (MarksPage) return;
    if (window.location.hash.replace(/^#/, "").startsWith("/marks")) {
      window.location.replace(`${window.location.pathname}#top`);
    }
  }, [route]);

  if (route.name === "marks" && MarksPage) {
    return (
      <React.Suspense fallback={null}>
        <MarksPage theme={theme} onToggleTheme={toggleTheme} />
      </React.Suspense>
    );
  }

  let page: React.ReactNode;
  if (route.name === "record") page = <RecordPage />;
  else if (route.name === "experience")
    page = <ExperiencePage focus={route.focus} />;
  else if (route.name === "projects") page = <ProjectsPage />;
  else if (route.name === "project")
    page = <ProjectPage slug={route.slug} theme={theme} />;
  else page = <Home theme={theme} />;

  // Every page shares the one nav bar. The front page is a wider sheet
  // than the reading pages; widening the container there keeps the nav
  // bar's edges in line with it.
  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        ...(route.name === "home"
          ? { ["--container" as string]: "1360px" }
          : {}),
      }}
    >
      <NavBar
        brand={profile.name}
        items={navItems}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      {page}
    </div>
  );
}
