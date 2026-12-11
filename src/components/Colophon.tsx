import { profile } from "../data";

/** The footer every page ends on, cut to a single line. */
export function Colophon() {
  return (
    <footer className="colophon">
      <span className="mono-label">
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span className="mono-label">
        Set in EB Garamond and Space Mono · Annotated in red ink
      </span>
      <span className="mono-label">{profile.location}</span>
    </footer>
  );
}
