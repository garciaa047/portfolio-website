import React from "react";
import { annotate } from "rough-notation";

/**
 * Pen: a mark made in the professor's red pen. Wraps a phrase and, the
 * first time it scrolls into view, draws a hand-made underline, circle,
 * box, or bracket around it (rough-notation). The stroke takes its colour
 * from `--annotation` in app.css, so it flips with the theme.
 *
 * The drawing waits for the webfonts, since a late font swap would move
 * the text out from under it. Reduced-motion users get the finished mark
 * with no drawing-on.
 */
export function Pen({
  children,
  type = "underline",
  delay = 600,
  duration = 700,
  strokeWidth = 1.5,
  padding,
  brackets,
  nowrap = false,
}: {
  children: React.ReactNode;
  type?: "underline" | "circle" | "box" | "bracket";
  /** Wait after entering the viewport, so a parent's reveal can settle. */
  delay?: number;
  duration?: number;
  strokeWidth?: number;
  padding?: number | [number, number] | [number, number, number, number];
  brackets?: "left" | "right" | "top" | "bottom";
  /** Keep the phrase on one line. A circle or box needs this. */
  nowrap?: boolean;
}) {
  const wrapRef = React.useRef<HTMLSpanElement>(null);
  const inkRef = React.useRef<HTMLSpanElement>(null);

  // An inline `padding={[3, 7]}` is a new array every render. Key the
  // effect on its contents, or each re-render would redraw the mark.
  const paddingKey = JSON.stringify(padding ?? null);

  React.useEffect(() => {
    const pad = JSON.parse(paddingKey) as typeof padding | null;
    const wrap = wrapRef.current;
    const ink = inkRef.current;
    if (!wrap || !ink) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const mark = annotate(ink, {
      type,
      animate: !reduce,
      animationDuration: duration,
      strokeWidth,
      padding: pad ?? (type === "underline" ? 2 : 4),
      brackets,
      iterations: type === "underline" ? 2 : 1,
      // An underline follows the phrase across a line break.
      multiline: type === "underline",
    });

    let cancelled = false;
    let timer = 0;

    const draw = () => {
      const fonts = document.fonts?.ready ?? Promise.resolve();
      fonts.then(() => {
        if (cancelled) return;
        timer = window.setTimeout(() => mark.show(), reduce ? 0 : delay);
      });
    };

    let io: IntersectionObserver | undefined;
    if (reduce || !("IntersectionObserver" in window)) {
      draw();
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            draw();
          }
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      io.observe(wrap);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      io?.disconnect();
      mark.remove();
    };
  }, [type, delay, duration, strokeWidth, paddingKey, brackets]);

  /* The outer span is positioned so the drawing, which the library
     places absolutely, travels with the phrase when content above it
     changes height. It also gives the library a parent React does not
     reconcile children in. */
  return (
    <span
      ref={wrapRef}
      className="pen"
      style={{ position: "relative", whiteSpace: nowrap ? "nowrap" : undefined }}
    >
      <span ref={inkRef}>{children}</span>
    </span>
  );
}

/**
 * Returns `text` with the first occurrence of `phrase` underlined in pen.
 * If the phrase is missing or absent from the text, the text comes back
 * untouched, so content edits can't break the page.
 */
export function penned(text: string, phrase?: string): React.ReactNode {
  if (!phrase) return text;
  const at = text.indexOf(phrase);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <Pen>{phrase}</Pen>
      {text.slice(at + phrase.length)}
    </>
  );
}
