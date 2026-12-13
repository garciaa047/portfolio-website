import React from "react";

export interface RailItem {
  /** The id of the element on the page this entry stands for. */
  target: string;
  href: string;
  /** Always shown: a number, a year. */
  num: string;
  /** Slides out on hover, or stays out on wide screens. */
  name: string;
}

/**
 * Rail: every section of a long page, pinned to the left edge as you
 * scroll. A red marker follows your place on the page, and any entry
 * jumps to its section. Used by Projects and Experience. Styles are in
 * app.css (.rail-*).
 */
export function Rail({ items, label }: { items: RailItem[]; label: string }) {
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLOListElement>(null);
  const markerRef = React.useRef<HTMLSpanElement>(null);
  const targets = items.map((it) => it.target).join(" ");

  // The red marker follows your place on the page. Reading from a line
  // 35% of the way down the window, it sits on an entry while that
  // section's top passes the line, and slides toward the next entry in
  // step with the scroll to the next section.
  React.useEffect(() => {
    const list = listRef.current;
    const marker = markerRef.current;
    if (!list || !marker) return;
    const ids = targets.split(" ");
    let raf = 0;

    const update = () => {
      raf = 0;
      const links = [...list.querySelectorAll<HTMLElement>("a")];
      const cards = ids.map((id) => document.getElementById(id));
      if (links.length === 0 || cards.some((c) => !c)) return;

      // Entry centres, relative to the list.
      const top0 = list.getBoundingClientRect().top;
      const centres = links.map((a) => {
        const r = a.getBoundingClientRect();
        return r.top - top0 + r.height / 2;
      });
      // Where each section starts, against the reading line; the last
      // section's end stands in as one more start.
      const line = window.innerHeight * 0.35;
      const starts = cards.map((c) => c!.getBoundingClientRect().top - line);
      starts.push(cards[cards.length - 1]!.getBoundingClientRect().bottom - line);
      // The first entry counts from the top of the page, so the marker
      // starts on it rather than partway down.
      starts[0] = -window.scrollY;

      // A fractional index into the entries.
      let i = 0;
      while (i < cards.length - 1 && starts[i + 1] <= 0) i++;
      const span = starts[i + 1] - starts[i];
      const t = span > 0 ? Math.min(1, Math.max(0, -starts[i] / span)) : 0;
      // At the foot of the page the last section may never reach the
      // line, so the bottom of the page counts as reaching it.
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      const last = cards.length - 1;
      const pos = atEnd || i === last ? last : i + t;

      const lo = Math.floor(pos);
      const hi = Math.min(lo + 1, centres.length - 1);
      const y = centres[lo] + (centres[hi] - centres[lo]) * (pos - lo);
      marker.style.transform = `translateY(${y.toFixed(1)}px) translateY(-50%)`;
      marker.style.opacity = "1";
      setActive(Math.round(pos));
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Sections change height as figures load and notes open.
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, [targets]);

  return (
    <nav className="rail" aria-label={label}>
      {/* Beside the list, not in it; the rail is fixed, so both measure
          from the same top. */}
      <span ref={markerRef} className="rail-marker" aria-hidden="true" />
      <ol ref={listRef}>
        {items.map((it, i) => (
          <li key={it.target}>
            <a
              href={it.href}
              aria-current={i === active ? "true" : undefined}
            >
              <span className="rail-num">{it.num}</span>
              <span className="rail-name">{it.name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
