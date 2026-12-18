"use client";

import { TIMELINE_LABELS, TIMELINE_START } from "@/features/dashboard/data";

/**
 * Year slider from TIMELINE_START to today. The right end is "Today".
 * Controlled: pass `value` (a year) and `onChange(year)`.
 */
export default function TimelineSlider({ value, onChange, maxYear }) {
  const span = maxYear - TIMELINE_START;
  const pos = (year) => `${((year - TIMELINE_START) / span) * 100}%`;
  const isToday = value >= maxYear;
  const badge = isToday
    ? new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : String(value);

  return (
    <div className="timeline px-10 pb-1 pt-2 sm:px-16">
      <div className="relative h-[50px]">
        {/* Year labels (click to jump) */}
        {TIMELINE_LABELS.map((y) => (
          <button
            key={y}
            type="button"
            tabIndex={-1}
            onClick={() => onChange(y)}
            className={`absolute top-0 -translate-x-1/2 text-xs font-medium transition-colors hover:text-foreground ${
              value === y ? "text-foreground" : "text-muted-foreground"
            }`}
            style={{ left: pos(y) }}
          >
            {y}
          </button>
        ))}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => onChange(maxYear)}
          className="absolute right-0 top-0 translate-x-1/2 text-xs font-semibold uppercase"
        >
          Today
        </button>

        {/* Track */}
        <div className="absolute inset-x-0 top-[22px] h-px bg-border" />
        <div className="absolute left-0 top-[22px] h-0.5 -translate-y-px bg-brand/60" style={{ width: pos(value) }} />

        {/* Yearly ticks */}
        {Array.from({ length: span + 1 }, (_, i) => TIMELINE_START + i).map((y) => (
          <span
            key={y}
            aria-hidden
            className={`absolute top-[22px] w-px -translate-x-1/2 ${y <= value ? "bg-brand/70" : "bg-muted-foreground/40"} ${
              y % 5 === 0 ? "h-2.5" : "h-1.5"
            }`}
            style={{ left: pos(y) }}
          />
        ))}

        {/* Thumb + date badge (visual only; the range input handles interaction) */}
        <span
          aria-hidden
          className="timeline-thumb pointer-events-none absolute top-[15px] h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-background bg-brand shadow ring-2 ring-brand/30"
          style={{ left: pos(value) }}
        />
        <span
          aria-hidden
          suppressHydrationWarning
          className="pointer-events-none absolute top-[32px] -translate-x-1/2 whitespace-nowrap rounded-md bg-brand px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-foreground shadow-sm"
          style={{ left: pos(value) }}
        >
          {badge}
        </span>

        {/* Accessible native slider laid over the track */}
        <input
          type="range"
          min={TIMELINE_START}
          max={maxYear}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Show events up to year"
          aria-valuetext={isToday ? "Today" : String(value)}
          className="timeline-range absolute inset-x-0 top-[12px] h-5 w-full cursor-pointer"
        />
      </div>
    </div>
  );
}
