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
  narrow = false,
  actions,
  children,
}: {
  title: string;
  lede?: string;
  /** Less air above and below the title, for a page that should get
      to its content quickly. */
  compact?: boolean;
  /** A reading column, centred, for a page of text rather than
      figures. */
  narrow?: boolean;
  /** Set at the right end of the title's line, e.g. a download. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const cls = `page${compact ? " is-compact" : ""}${narrow ? " is-narrow" : ""}`;
  return (
    <div className="page-shell">
      <main className={cls}>
        <header className="page-head hero-enter">
          <div className="page-title">
            <h1>{title}</h1>
            {actions && <div className="page-actions">{actions}</div>}
          </div>
          {lede && <p>{lede}</p>}
        </header>
        {children}
      </main>
      <Colophon />
    </div>
  );
}
