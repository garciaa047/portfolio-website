import React from "react";

/** A living status: red pulse dot and a red-ink label. Styled in
    app.css (.proj-status), shared by the front page and Projects. */
export function Status({ children }: { children: React.ReactNode }) {
  return (
    <span className="proj-status">
      <span className="pulse-dot" />
      {children}
    </span>
  );
}
