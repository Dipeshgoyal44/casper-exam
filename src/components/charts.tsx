"use client";

import { useState, type PointerEvent } from "react";
import type { SkillPoint } from "@/lib/progress";

const W = 320;
const fmtDay = (t: number) => new Date(t).toLocaleDateString("en-NZ", { day: "numeric", month: "short" });

/** Sessions per week. One series, so no legend; hover or focus a bar for its value. */
export function WeeklyBars({ weeks }: { weeks: { start: number; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const H = 132;
  const top = 18;
  const base = H - 22;
  const max = Math.max(3, ...weeks.map((w) => w.count));
  const slot = W / weeks.length;
  const bw = Math.min(28, slot - 10);
  const y = (v: number) => base - (v / max) * (base - top);
  const last = weeks.length - 1;

  return (
    <figure className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible" role="img" aria-label="Practice sessions per week, last 8 weeks">
        <line x1={0} x2={W} y1={base} y2={base} className="stroke-line" strokeWidth={1} />
        {weeks.map((w, i) => {
          const x = i * slot + (slot - bw) / 2;
          const h = base - y(w.count);
          const active = hover === i;
          return (
            <g
              key={w.start}
              tabIndex={0}
              role="button"
              aria-label={`Week of ${fmtDay(w.start)}: ${w.count} ${w.count === 1 ? "session" : "sessions"}`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className="outline-none"
            >
              <rect x={i * slot} y={0} width={slot} height={H} fill="transparent" />
              {w.count > 0 && (
                <path
                  d={`M${x},${base} v${-(h - 4)} a4,4 0 0 1 4,-4 h${bw - 8} a4,4 0 0 1 4,4 v${h - 4} z`}
                  className={active ? "fill-primary-hover" : i === last ? "fill-primary" : "fill-primary/55"}
                />
              )}
              {(i === last || active) && (
                <text x={x + bw / 2} y={y(w.count) - 6} textAnchor="middle" className="fill-ink text-[11px] font-semibold tabular-nums">
                  {w.count}
                </text>
              )}
              {(i % 2 === last % 2 || active) && (
                <text x={x + bw / 2} y={H - 6} textAnchor="middle" className="fill-ink-faint text-[10px]">
                  {i === last ? "This week" : fmtDay(w.start)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/** One skill over time: each rating as a dot, the smoothed trend as a line. Crosshair snaps to the nearest practice. */
export function SkillTrend({ points, label }: { points: SkillPoint[]; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const H = 170;
  const left = 22;
  const right = 10;
  const top = 12;
  const base = H - 24;
  const n = points.length;
  const x = (i: number) => (n === 1 ? (left + W - right) / 2 : left + (i / (n - 1)) * (W - left - right));
  const y = (v: number) => base - ((v - 1) / 4) * (base - top);
  const path = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.trend).toFixed(1)}`).join(" ");

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    setHover(best);
  };
  const h = hover !== null ? points[hover] : null;

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto overflow-visible touch-pan-y"
        role="img"
        aria-label={`${label}: your ratings over ${n} ${n === 1 ? "practice" : "practices"}, latest trend ${points.at(-1)?.trend.toFixed(1)} out of 5`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setHover((v) => Math.min(n - 1, (v ?? -1) + 1));
          if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? n) - 1));
        }}
        onBlur={() => setHover(null)}
      >
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={left} x2={W - right} y1={y(v)} y2={y(v)} className="stroke-line" strokeWidth={1} strokeDasharray={v === 1 ? undefined : "2 4"} />
            <text x={left - 8} y={y(v) + 3.5} textAnchor="end" className="fill-ink-faint text-[10px] tabular-nums">
              {v}
            </text>
          </g>
        ))}
        {h && <line x1={x(hover!)} x2={x(hover!)} y1={top - 4} y2={base} className="stroke-ink-faint" strokeWidth={1} />}
        {n > 1 && <path d={path} fill="none" className="stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
        {points.map((p, i) => (
          <circle
            key={p.attemptId}
            cx={x(i)}
            cy={y(p.rating)}
            r={hover === i ? 5.5 : 4}
            className={hover === i ? "fill-primary stroke-surface" : "fill-surface stroke-primary"}
            strokeWidth={2}
          />
        ))}
        <text x={left} y={H - 6} className="fill-ink-faint text-[10px]">
          {fmtDay(points[0].at)}
        </text>
        {n > 1 && (
          <text x={W - right} y={H - 6} textAnchor="end" className="fill-ink-faint text-[10px]">
            {fmtDay(points[n - 1].at)}
          </text>
        )}
      </svg>
      {h && (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border border-line bg-surface px-3 py-2 shadow-sm text-sm whitespace-nowrap"
          style={{ left: `clamp(4.5rem, ${(x(hover!) / W) * 100}%, calc(100% - 4.5rem))` }}
          role="status"
        >
          <p className="font-semibold tabular-nums">
            Rated {h.rating} · trend {h.trend.toFixed(1)}
          </p>
          <p className="text-ink-soft">{fmtDay(h.at)}</p>
        </div>
      )}
    </figure>
  );
}
