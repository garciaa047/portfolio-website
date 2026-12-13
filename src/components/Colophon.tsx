import { profile } from "../data";
import { PageArrows } from "./PageArrows";

/** The footer every page ends on, cut to a single line, with the arrows
    to the neighbouring pages just above it. */
export function Colophon() {
  return (
    <>
      <PageArrows />
      <footer className="colophon">
      <span className="mono-label">
        © {new Date().getFullYear()} {profile.name}
      </span>
      <span className="mono-label">
        Set in EB Garamond and Space Mono · Annotated in red ink
      </span>
      <span className="mono-label">{profile.location}</span>
      </footer>
    </>
  );
}
