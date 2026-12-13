import React from "react";
import { Colophon } from "./Colophon";

/**
 * Page: the frame every page past the front one shares. A plain serif
 * title with one sentence under it, the content, and the same one-line
 * footer as the front page. Styles are in app.css (.page-*).
 */
export function Page({
  title,
  lede,
  compact = false,
  children,
}: {
  title: string;
  lede?: string;
  /** Less air above and below the title, for a page that should get
      to its content quickly. */
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="page-shell">
      <main className={`page${compact ? " is-compact" : ""}`}>
        <header className="page-head hero-enter">
          <h1>{title}</h1>
          {lede && <p>{lede}</p>}
        </header>
        {children}
      </main>
      <Colophon />
    </div>
  );
}
