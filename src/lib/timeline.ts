import type { ExperienceItem } from "../data";

const MONTHS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
];

/** "May 2026" → months since year 0 (2026 * 12 + 4). */
export function parseMonth(s: string): number {
  const m = s.trim().match(/^([A-Za-z]{3})\w*\s+(\d{4})$/);
  if (!m) throw new Error(`Unreadable month: "${s}"`);
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) throw new Error(`Unreadable month: "${s}"`);
  return Number(m[2]) * 12 + month;
}

export function monthLabel(t: number): string {
  const name = MONTHS[t % 12];
  return `${name[0].toUpperCase()}${name.slice(1)} ${Math.floor(t / 12)}`;
}

export type Tense = "past" | "present" | "future";

export interface Span {
  item: ExperienceItem;
  /** First month served. */
  start: number;
  /** The month after the last one served, so end - start is the length. */
  end: number;
  months: number;
  tense: Tense;
}

/** Each role as a span of months, oldest first. A period reads
    "May 2026 to Dec 2026", both months inclusive. */
export function toSpans(items: ExperienceItem[], now: number): Span[] {
  return items
    .map((item) => {
      const [a, b] = item.period.split(/\s+to\s+/i);
      const start = parseMonth(a);
      const end = (b && !/present/i.test(b) ? parseMonth(b) : now) + 1;
      const tense: Tense =
        now < start ? "future" : now >= end ? "past" : "present";
      return { item, start, end, months: end - start, tense };
    })
    .sort((x, y) => x.start - y.start);
}

export function thisMonth(): number {
  const d = new Date();
  return d.getFullYear() * 12 + d.getMonth();
}

/** "4 mo.", "1 yr 2 mo." */
export function lengthLabel(months: number): string {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (!y) return `${m} mo.`;
  return m ? `${y} yr ${m} mo.` : `${y} yr`;
}
