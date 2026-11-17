/* Sample drawings, one per class, in tray coordinates (300×300). Each
   was checked against the actual trained weights through the same
   rasterize→normalize pipeline the tray uses, and classifies as its own
   label. Re-check after changing any coordinates.

   Shapes are given as a few control points and run through a smoothing
   spline, then resampled to even spacing. The ghost draws one point per
   tick, so even spacing is what makes the pen move at a steady speed
   instead of racing down long edges and crawling round tight ones. */

type Pt = { x: number; y: number };
type Stroke = Pt[];

/** Distance between consecutive points of a finished stroke, in px. */
const SPACING = 6;

const pts = (xy: number[][]): Pt[] => xy.map(([x, y]) => ({ x, y }));

/** Walks a polyline and returns points every SPACING px along it. */
function resample(path: Pt[]): Stroke {
  const out: Pt[] = [path[0]];
  let carry = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len === 0) continue;
    let d = SPACING - carry;
    while (d <= len) {
      const f = d / len;
      out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
      d += SPACING;
    }
    carry = (carry + len) % SPACING;
  }
  const last = path[path.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last.x - tail.x, last.y - tail.y) > 0.5) out.push(last);
  return out;
}

/** A straight-edged stroke through the given corners. */
const poly = (xy: number[][]): Stroke => resample(pts(xy));

/** A smooth stroke through the given points (Catmull-Rom). A closed
    curve returns to its first point. */
function curve(xy: number[][], closed = false): Stroke {
  const p = pts(xy);
  const n = p.length;
  const at = (i: number) =>
    closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  const dense: Pt[] = [];
  const segments = closed ? n : n - 1;
  for (let i = 0; i < segments; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    for (let s = 0; s < 16; s++) {
      const t = s / 16;
      const t2 = t * t;
      const t3 = t2 * t;
      dense.push({
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  dense.push(closed ? p[0] : p[n - 1]);
  return resample(dense);
}

/** A true circle, drawn clockwise from twelve o'clock. */
function circle(cx: number, cy: number, r: number): Stroke {
  const dense: Pt[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = -Math.PI / 2 + (i / 72) * Math.PI * 2;
    dense.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return resample(dense);
}

/** A canopy: a circle with soft lobes, like a cloud. */
function canopy(cx: number, cy: number, r: number, lobes: number): Stroke {
  const dense: Pt[] = [];
  for (let i = 0; i <= 120; i++) {
    const a = -Math.PI / 2 + (i / 120) * Math.PI * 2;
    const rr = r * (1 + 0.11 * Math.cos(lobes * a));
    dense.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
  }
  return resample(dense);
}

export const SPECIMENS: Record<string, Stroke[]> = {
  /* A round face, the four hour marks, and hands at ten past ten. */
  clock: [
    circle(150, 150, 96),
    poly([[150, 62], [150, 76]]),
    poly([[238, 150], [224, 150]]),
    poly([[150, 238], [150, 224]]),
    poly([[62, 150], [76, 150]]),
    poly([[150, 150], [112, 112]]),
    poly([[150, 150], [196, 96]]),
  ],

  /* A body with the dip at the top, a stem, and a leaf. */
  apple: [
    curve(
      [
        [150, 104], [122, 88], [90, 98], [70, 136], [76, 188], [104, 234],
        [134, 246], [150, 238], [166, 246], [196, 234], [224, 188],
        [230, 136], [210, 98], [178, 88],
      ],
      true,
    ),
    curve([[150, 104], [152, 82], [162, 58]]),
    curve([[160, 76], [178, 54], [206, 50], [192, 72], [160, 76]]),
  ],

  /* A lobed canopy on a trunk that widens toward the ground. */
  tree: [
    canopy(150, 108, 76, 7),
    curve([[136, 178], [136, 220], [124, 262]]),
    curve([[164, 178], [164, 220], [176, 262]]),
    poly([[112, 262], [188, 262]]),
  ],

  /* Waistband, two legs, and the seam between them. */
  pants: [
    poly([
      [86, 56], [214, 56], [230, 252], [170, 252], [150, 132], [130, 252],
      [70, 252], [86, 56],
    ]),
    poly([[84, 80], [216, 80]]),
  ],

  /* Seen from above: fuselage, swept wings, and a tailplane. */
  airplane: [
    curve(
      [
        [262, 150], [236, 139], [150, 136], [64, 140], [44, 150], [64, 160],
        [150, 164], [236, 161],
      ],
      true,
    ),
    poly([[178, 137], [128, 56], [106, 56], [128, 137]]),
    poly([[178, 163], [128, 244], [106, 244], [128, 163]]),
    poly([[82, 139], [58, 102], [44, 102], [56, 140]]),
    poly([[82, 161], [58, 198], [44, 198], [56, 160]]),
  ],
};
