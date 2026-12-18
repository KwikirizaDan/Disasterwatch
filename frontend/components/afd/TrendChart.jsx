"use client";

import { useId, useRef, useState } from "react";
import { formatDateTime, formatNumber } from "@/lib/format";

/**
 * Line chart (DESIGN.md §6 "Chart style"): accent lines, a vertical marker at `selectedTime`,
 * no decorative gradients. Hover or focus shows a tooltip; a visually hidden table is the
 * text alternative (DESIGN.md §11).
 *
 * Either `points=[{ at, value }]` (one series) or `series=[{ label, points, color, dashed }]`.
 */
export default function TrendChart({ points, series, markerAt, label, height = 140, width = 320, className = "", showLegend }) {
  const id = useId();
  const svgRef = useRef(null);
  const [hover, setHover] = useState(null);
  const all = series ?? (points ? [{ label, points, color: "var(--water)" }] : []);
  const base = all[0]?.points ?? [];
  const W = width; // viewBox width: set it near the rendered width so labels stay text-sized
  const H = height;
  const PAD = { l: 38, r: 10, t: 10, b: 20 };

  if (!base.length) {
    return <p className="text-sm text-muted-foreground">No figures for this period yet.</p>;
  }

  const times = all.flatMap((s) => s.points.map((p) => new Date(p.at).getTime()));
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const vMax = Math.max(1, ...all.flatMap((s) => s.points.map((p) => p.value)));
  const x = (t) => PAD.l + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + (1 - v / vMax) * (H - PAD.t - PAD.b);
  const pathFor = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${x(new Date(p.at).getTime())},${y(p.value)}`).join(" ");
  const mt = markerAt ? Math.min(t1, Math.max(t0, new Date(markerAt).getTime())) : null;

  const pick = (clientX) => {
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    base.forEach((p, i) => {
      if (Math.abs(x(new Date(p.at).getTime()) - sx) < Math.abs(x(new Date(base[best].at).getTime()) - sx)) best = i;
    });
    setHover(best);
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") setHover((h) => Math.min(base.length - 1, (h ?? -1) + 1));
    else if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? base.length) - 1));
    else if (e.key === "Escape") setHover(null);
    else return;
    e.preventDefault();
  };

  const hp = hover != null ? base[hover] : null;
  const hx = hp ? x(new Date(hp.at).getTime()) : 0;
  const first = base[0];
  const last = base.at(-1);
  const legend = showLegend ?? all.length > 1;

  return (
    <div className={`relative ${className}`}>
      {legend && (
        <ul className="mb-1 flex flex-wrap gap-3 text-xs text-muted-foreground" aria-hidden>
          {all.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span className="h-0.5 w-4" style={{ backgroundColor: s.color, borderTop: s.dashed ? `2px dashed ${s.color}` : undefined }} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none outline-none"
        role="img"
        tabIndex={0}
        aria-label={`${label}. ${formatNumber(first.value)} on ${formatDateTime(first.at)} to ${formatNumber(last.value)} on ${formatDateTime(last.at)} UTC. Use left and right arrows to read values.`}
        aria-describedby={`${id}-table`}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKeyDown}
        onBlur={() => setHover(null)}
      >
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(vMax * f)} y2={y(vMax * f)} stroke="var(--line)" />
            <text x={PAD.l - 6} y={y(vMax * f)} textAnchor="end" dominantBaseline="central" fontSize={11} fill="var(--ash)">
              {formatNumber(Math.round(vMax * f))}
            </text>
          </g>
        ))}
        {all.map((s) => (
          <path
            key={s.label}
            d={pathFor(s.points)}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "4 4" : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        {mt != null && (
          <g>
            <line x1={x(mt)} x2={x(mt)} y1={PAD.t} y2={H - PAD.b} stroke="var(--sev-warning)" strokeWidth={2} />
            <circle cx={x(mt)} cy={PAD.t} r={3.5} fill="var(--sev-warning)" />
          </g>
        )}
        {hp && (
          <g>
            <line x1={hx} x2={hx} y1={PAD.t} y2={H - PAD.b} stroke="var(--ash)" strokeDasharray="2 3" />
            {all.map((s) => {
              const sp = s.points.find((p) => p.at === hp.at);
              return sp ? <circle key={s.label} cx={hx} cy={y(sp.value)} r={4} fill="var(--card)" stroke={s.color} strokeWidth={2} /> : null;
            })}
          </g>
        )}
        <text x={PAD.l} y={H - 4} fontSize={11} fill="var(--ash)">
          {formatDateTime(first.at)}
        </text>
        <text x={W - PAD.r} y={H - 4} fontSize={11} textAnchor="end" fill="var(--ash)">
          {formatDateTime(last.at)}
        </text>
      </svg>
      {hp && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-6 z-10 -translate-x-1/2 rounded-[var(--radius-control)] border bg-card px-2.5 py-1.5 text-xs shadow-md"
          style={{ left: `clamp(4.5rem, ${(hx / W) * 100}%, calc(100% - 4.5rem))` }}
        >
          <p className="text-muted-foreground">{formatDateTime(hp.at)} UTC</p>
          {all.map((s) => {
            const sp = s.points.find((p) => p.at === hp.at);
            return sp ? (
              <p key={s.label} className="font-semibold tabular">
                {s.label}: {formatNumber(sp.value)}
              </p>
            ) : null;
          })}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {hp ? `${formatDateTime(hp.at)} UTC. ${all.map((s) => `${s.label} ${formatNumber(s.points.find((p) => p.at === hp.at)?.value)}`).join(". ")}` : ""}
      </p>
      <table id={`${id}-table`} className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Time (UTC)</th>
            {all.map((s) => (
              <th key={s.label} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {base.map((p) => (
            <tr key={p.at}>
              <th scope="row">{formatDateTime(p.at)}</th>
              {all.map((s) => (
                <td key={s.label}>{formatNumber(s.points.find((q) => q.at === p.at)?.value)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
