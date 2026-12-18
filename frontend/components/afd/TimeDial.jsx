"use client";

import { useEffect, useRef } from "react";
import { formatDateTime } from "@/lib/format";
import { SEVERITY } from "@/lib/vocab";
import { indexForTime } from "@/lib/timeIndex";

/**
 * TimeDial: the signature control (DESIGN.md §1 and §6, UI_SPEC.md §4 "Dial").
 *
 * - `steps`: snapshot times, oldest first: `{ at: ISO, label, severity?, key? }`.
 *   `key: true` marks key events (first report, alert issued, peak, response) drawn as outer ticks.
 * - `value`: "live" or an ISO time (the global `selectedTime`).
 * - `onChange(next)`: receives "live" or an ISO time. It always snaps to a step.
 *
 * Rotary knob from md up, horizontal scrubber below md. Both are `role="slider"` with
 * `aria-valuetext`, arrow keys (step), PageUp/PageDown (day), Home (start) and End (live).
 */
const ARC = 270; // degrees of travel
const START = -ARC / 2;
const DAY = 86_400_000;

function describe(steps, idx, live) {
  const step = steps[idx];
  if (!step) return { title: "No data", label: "", text: "No snapshots yet" };
  const day = Math.floor((new Date(step.at) - new Date(steps[0].at)) / DAY) + 1;
  const time = formatDateTime(step.at).split(", ").pop();
  const title = live ? "Live" : `Day ${day}, ${time}`;
  const text = `${live ? "Live. Latest snapshot " : ""}${formatDateTime(step.at)} UTC. ${step.label}`;
  return { title, label: step.label, text, date: formatDateTime(step.at) };
}

function useDialKeys(steps, idx, select) {
  return (e) => {
    const n = steps.length;
    if (!n) return;
    const t = new Date(steps[idx].at).getTime();
    let next = null;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = Math.min(n - 1, idx + 1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = Math.max(0, idx - 1);
        break;
      case "PageUp": {
        const i = steps.findIndex((s) => new Date(s.at).getTime() >= t + DAY);
        next = i === -1 ? n - 1 : i;
        break;
      }
      case "PageDown": {
        let i = 0;
        steps.forEach((s, j) => {
          if (new Date(s.at).getTime() <= t - DAY) i = j;
        });
        next = i;
        break;
      }
      case "Home":
        next = 0;
        break;
      case "End":
        next = n - 1;
        break;
      default:
        return;
    }
    e.preventDefault();
    select(next);
  };
}

export default function TimeDial({ steps, value, onChange, label = "Time", className = "" }) {
  const n = steps.length;
  const live = value === "live" || value == null;
  const idx = indexForTime(steps, value);
  const info = describe(steps, idx, live);

  // The last step is "now": selecting it returns to live.
  const select = (i) => onChange(i >= n - 1 ? "live" : steps[i].at);
  const onKeyDown = useDialKeys(steps, idx, select);

  const sliderProps = {
    role: "slider",
    tabIndex: 0,
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": Math.max(0, n - 1),
    "aria-valuenow": idx,
    "aria-valuetext": info.text,
    onKeyDown,
  };

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <RotaryDial steps={steps} idx={idx} live={live} info={info} select={select} sliderProps={sliderProps} />
      <LinearScrubber steps={steps} idx={idx} info={info} select={select} sliderProps={sliderProps} />
      <div className="flex w-full items-center justify-between gap-2">
        <p className="min-w-0 text-xs text-muted-foreground" aria-hidden>
          {live ? "Showing live data" : `Viewing ${info.date} UTC`}
        </p>
        <button
          type="button"
          onClick={() => onChange("live")}
          aria-pressed={live}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
            live ? "bg-ink text-white dark:bg-mist dark:text-foreground" : "bg-card hover:bg-muted"
          }`}
        >
          <span className={`h-2 w-2 rounded-full bg-ok ${live ? "afd-live-dot" : ""}`} aria-hidden />
          Live
        </button>
      </div>
    </div>
  );
}

function angleFor(i, n) {
  return n <= 1 ? 0 : START + (ARC * i) / (n - 1);
}

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function RotaryDial({ steps, idx, live, info, select, sliderProps }) {
  const ref = useRef(null);
  const n = steps.length;
  const size = 184;
  const c = size / 2;
  const pointer = angleFor(idx, n);

  // Keep the latest values for the non-passive wheel listener.
  const latest = useRef({ idx, n, select });
  useEffect(() => {
    latest.current = { idx, n, select };
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e) => {
      const { idx: i, n: count, select: sel } = latest.current;
      e.preventDefault();
      sel(Math.max(0, Math.min(count - 1, i + (e.deltaY > 0 ? 1 : -1))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const pickFromPointer = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    deg = Math.max(START, Math.min(-START, deg));
    select(Math.round(((deg - START) / ARC) * (n - 1)));
  };

  return (
    <div
      ref={ref}
      {...sliderProps}
      className="relative hidden touch-none select-none rounded-full md:block"
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pickFromPointer(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) pickFromPointer(e);
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        {/* Key-event ticks on the outer ring, colored by severity. */}
        {steps.map((s, i) => {
          const [x1, y1] = polar(c, c, s.key ? 80 : 84, angleFor(i, n));
          const [x2, y2] = polar(c, c, 90, angleFor(i, n));
          return (
            <line
              key={s.at}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={s.key && s.severity ? SEVERITY[s.severity].color : "var(--ash)"}
              strokeWidth={s.key ? 3 : 1.5}
              strokeLinecap="round"
            />
          );
        })}
        {/* Knob with a ridged edge. */}
        <circle cx={c} cy={c} r={74} fill="var(--ink)" />
        {Array.from({ length: 60 }, (_, i) => {
          const [x1, y1] = polar(c, c, 69, i * 6);
          const [x2, y2] = polar(c, c, 74, i * 6);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(234,241,244,0.28)" strokeWidth={1} />;
        })}
        <circle cx={c} cy={c} r={66} fill="none" stroke="rgba(234,241,244,0.18)" />
        {/* Pointer. */}
        {(() => {
          const [px, py] = polar(c, c, 60, pointer);
          return <circle cx={px} cy={py} r={5} fill="#eaf1f4" />;
        })()}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-9 text-center text-white">
        <span className="flex items-center gap-1.5 font-display text-lg font-semibold tabular">
          {live && <span className="afd-live-dot h-2 w-2 rounded-full bg-ok" aria-hidden />}
          {info.title}
        </span>
        <span className="mt-0.5 line-clamp-2 text-xs text-white/85">{info.label}</span>
      </div>
    </div>
  );
}

function LinearScrubber({ steps, idx, info, select, sliderProps }) {
  const ref = useRef(null);
  const n = steps.length;
  const pct = (i) => (n <= 1 ? 100 : (i / (n - 1)) * 100);

  const pickFromPointer = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    select(Math.round(ratio * (n - 1)));
  };

  return (
    <div className="w-full md:hidden">
      <p className="mb-1 text-sm">
        <span className="font-display font-semibold">{info.title}</span>
        <span className="text-muted-foreground"> · {info.label}</span>
      </p>
      <div
        ref={ref}
        {...sliderProps}
        className="relative h-11 touch-none select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pickFromPointer(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pickFromPointer(e);
        }}
      >
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
        <div className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-water" style={{ width: `${pct(idx)}%` }} />
        {steps.map((s, i) => (
          <span
            key={s.at}
            aria-hidden
            className="absolute top-1/2 w-0.5 -translate-x-1/2 rounded"
            style={{
              left: `${pct(i)}%`,
              height: s.key ? 16 : 8,
              marginTop: s.key ? -8 : -4,
              backgroundColor: s.key && s.severity ? SEVERITY[s.severity].color : "var(--ash)",
            }}
          />
        ))}
        <span
          aria-hidden
          className="absolute top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink shadow"
          style={{ left: `${pct(idx)}%` }}
        />
      </div>
    </div>
  );
}
