import React from "react";
import { flushSync } from "react-dom";
import { NavBar } from "./components/NavBar";
import { PageArrows } from "./components/PageArrows";
import { Home } from "./sections/Home";
import { ProjectsPage } from "./sections/ProjectsPage";
import { ExperiencePage } from "./sections/ExperiencePage";
import { useTheme } from "./useTheme";
import { nav, profile } from "./data";
import "./app.css";

type Route =
  | { name: "home" }
  | { name: "experience"; focus?: string }
  | { name: "projects"; focus?: string };

function getRoute(): Route {
  const hash = window.location.hash.replace(/^#/, "");
  // The old Record page now lives at the foot of Experience.
  if (hash.startsWith("/record")) return { name: "experience" };
  // #/experience, or #/experience/<role id> to open the page at a role.
  const exp = hash.match(/^\/experience(?:\/([\w-]+))?/);
  if (exp) return { name: "experience", focus: exp[1] };
  // #/projects, or #/projects/<slug> to open the page at a project.
  const proj = hash.match(/^\/projects(?:\/([\w-]+))?\/?$/);
  if (proj) return { name: "projects", focus: proj[1] };
  return { name: "home" };
}

function useRoute() {
  const [route, setRoute] = React.useState<Route>(getRoute);
  // Which page is showing. Two routes with the same name are the same
  // page, e.g. the front page at #top and at #experience.
  const pageRef = React.useRef(route.name);

  React.useEffect(() => {
    const onHash = () => {
      const next = getRoute();
      const samePage = next.name === pageRef.current;
      pageRef.current = next.name;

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

export function App() {
  const [theme, toggleTheme] = useTheme();
  const route = useRoute();

  // Landing on home via an in-page anchor, like "#experience". The
  // section does not exist yet when the browser tries to scroll to it,
  // so finish the jump after render. Instant, so the page turn opens on
  // the section instead of scrolling to it.
  React.useEffect(() => {
    if (route.name !== "home") return;
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [route.name]);

  let page: React.ReactNode;
  if (route.name === "experience")
    page = <ExperiencePage focus={route.focus} />;
  else if (route.name === "projects")
    page = <ProjectsPage focus={route.focus} theme={theme} />;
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
        items={nav}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      {page}
      <PageArrows page={route.name} />
    </div>
  );
}
