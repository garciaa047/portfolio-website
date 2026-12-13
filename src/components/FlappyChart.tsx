import React from "react";

/* Smoothed mean episode reward against training timesteps (thousands),
   one point per 20k steps, read off the repo's own training plot
   (flappy-bc-ppo/plots/plot_1_reward_comparison.png). The first 500k
   steps only: the stretch where the cloned start pulls ahead. */
const PPO: [number, number][] = [
  [0, -1.0], [20, -1.0], [40, -1.0], [60, -1.0], [80, -0.7], [100, 0.2],
  [120, 1.3], [140, 2.5], [160, 3.4], [180, 3.7], [200, 3.7], [220, 3.8],
  [240, 3.9], [260, 4.1], [280, 3.9], [300, 4.0], [320, 4.4], [340, 4.8],
  [360, 5.3], [380, 5.5], [400, 5.6], [420, 5.1], [440, 5.0], [460, 5.0],
  [480, 5.5], [500, 6.5],
];
const BC_PPO: [number, number][] = [
  [0, 9.0], [20, 7.3], [40, 6.8], [60, 6.5], [80, 6.5], [100, 6.4],
  [120, 6.7], [140, 7.4], [160, 8.1], [180, 8.6], [200, 9.5], [220, 10.6],
  [240, 11.7], [260, 12.8], [280, 13.3], [300, 14.0], [320, 15.2],
  [340, 16.2], [360, 17.3], [380, 18.2], [400, 18.5], [420, 18.6],
  [440, 19.3], [460, 19.6], [480, 19.8], [500, 20.4],
];

const H = 300;
const PAD = { top: 26, right: 66, bottom: 46, left: 38 };
const Y_MIN = -2;
const Y_MAX = 22;
const X_MAX = 500;
const X_TICKS = [0, 100, 200, 300, 400, 500];
const Y_TICKS = [0, 5, 10, 15, 20];

const sy = (v: number) =>
  PAD.top + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * (H - PAD.top - PAD.bottom);

const fmtSteps = (k: number) => (k === 0 ? "0" : `${k}k`);

/**
 * FlappyChart: PPO alone against behavioral cloning + PPO, mean reward
 * over the first 500k steps. The cloned start (red ink) reaches about
 * 20 while PPO alone (ink) is still near 6. Each line is
 * named at its end, and BC + PPO is dashed too, so neither leans on
 * colour alone. Hover reads both values at a step. Drawn at its real
 * width, measured, so its type stays the same size on a phone. Styles
 * in app.css (.fchart-*).
 */
export function FlappyChart() {
  const [hover, setHover] = React.useState<number | null>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const [W, setW] = React.useState(400);

  React.useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(240, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sx = (k: number) =>
    PAD.left + (k / X_MAX) * (W - PAD.left - PAD.right);
  const path = (pts: [number, number][]) =>
    pts
      .map(([k, v], i) => `${i ? "L" : "M"}${sx(k).toFixed(1)},${sy(v).toFixed(1)}`)
      .join("");
  // Every other step label when the chart is narrow.
  const xTicks = W < 330 ? X_TICKS.filter((_, i) => i % 2 === 0) : X_TICKS;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const box = svg.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    const k = ((x - PAD.left) / (W - PAD.left - PAD.right)) * X_MAX;
    if (k < -20 || k > X_MAX + 20) return setHover(null);
    setHover(Math.round(Math.max(0, Math.min(X_MAX, k)) / 20));
  };

  const ppoEnd = PPO[PPO.length - 1];
  const bcEnd = BC_PPO[BC_PPO.length - 1];
  const tipLeft = hover !== null && hover > PPO.length / 2;

  return (
    <div className="fchart" ref={wrapRef}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Mean reward over the first 500k training steps. BC plus PPO reaches about 20 by 500k; PPO alone is near 6."
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {/* Faint gridlines first, so the data and axes sit on top. */}
        {Y_TICKS.map((v) => (
          <line
            key={v}
            className={v === 0 ? "fchart-base" : "fchart-grid"}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={sy(v)}
            y2={sy(v)}
          />
        ))}

        {/* The axes: solid, with tick marks. */}
        <line className="fchart-axis-line" x1={PAD.left} x2={PAD.left} y1={PAD.top} y2={H - PAD.bottom} />
        <line className="fchart-axis-line" x1={PAD.left} x2={W - PAD.right} y1={H - PAD.bottom} y2={H - PAD.bottom} />
        {Y_TICKS.map((v) => (
          <g key={v}>
            <line className="fchart-tick-mark" x1={PAD.left - 5} x2={PAD.left} y1={sy(v)} y2={sy(v)} />
            <text className={`fchart-tick${v === 0 ? " is-zero" : ""}`} x={PAD.left - 9} y={sy(v)} textAnchor="end" dominantBaseline="middle">
              {v}
            </text>
          </g>
        ))}
        {xTicks.map((k) => (
          <g key={k}>
            <line className="fchart-tick-mark" x1={sx(k)} x2={sx(k)} y1={H - PAD.bottom} y2={H - PAD.bottom + 5} />
            <text className={`fchart-tick${k === 0 ? " is-zero" : ""}`} x={sx(k)} y={H - PAD.bottom + 19} textAnchor="middle">
              {fmtSteps(k)}
            </text>
          </g>
        ))}

        {/* Axis titles: reward over the y-axis, steps under the x-axis. */}
        <text className="fchart-title" x={PAD.left - 9} y={PAD.top - 12}>
          Mean reward
        </text>
        <text className="fchart-title" x={(PAD.left + W - PAD.right) / 2} y={H - 6} textAnchor="middle">
          Training steps
        </text>

        <path className="fchart-line is-ppo" d={path(PPO)} />
        <path className="fchart-line is-bc" d={path(BC_PPO)} />

        {/* Named at the ends, which sit well apart. */}
        <text className="fchart-name" x={sx(ppoEnd[0]) + 6} y={sy(ppoEnd[1])} dominantBaseline="middle">
          PPO
        </text>
        <text className="fchart-name is-bc" x={sx(bcEnd[0]) + 6} y={sy(bcEnd[1])} dominantBaseline="middle">
          BC + PPO
        </text>

        {hover !== null && (
          <g className="fchart-hover" pointerEvents="none">
            <line x1={sx(hover * 20)} x2={sx(hover * 20)} y1={PAD.top} y2={H - PAD.bottom} />
            <circle className="is-ppo" cx={sx(hover * 20)} cy={sy(PPO[hover][1])} r={4} />
            <circle className="is-bc" cx={sx(hover * 20)} cy={sy(BC_PPO[hover][1])} r={4} />
          </g>
        )}

        {/* A wide hit area, so hover works anywhere over the plot. */}
        <rect x={PAD.left} y={PAD.top} width={W - PAD.left - PAD.right} height={H - PAD.top - PAD.bottom} fill="transparent" />
      </svg>

      {hover !== null && (
        <div
          className="fchart-tip"
          style={{
            left: `${(sx(hover * 20) / W) * 100}%`,
            transform: tipLeft ? "translateX(calc(-100% - 10px))" : "translateX(10px)",
          }}
        >
          <span className="fchart-tip-step">{fmtSteps(hover * 20)} steps</span>
          <span>
            <i className="fchart-key is-bc" /> BC + PPO <b>{BC_PPO[hover][1].toFixed(1)}</b>
          </span>
          <span>
            <i className="fchart-key is-ppo" /> PPO <b>{PPO[hover][1].toFixed(1)}</b>
          </span>
        </div>
      )}

    </div>
  );
}
