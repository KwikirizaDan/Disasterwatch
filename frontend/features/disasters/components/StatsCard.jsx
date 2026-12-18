"use client";

import { useState } from "react";
import TrendChart from "@/components/afd/TrendChart";
import { VerificationChip } from "@/components/afd/StatusChips";
import { formatNumber } from "@/lib/format";
import { METRIC_BY_ID } from "@/lib/vocab";
import { figureAt, snapshotAt } from "../lib/timeline";

const RANGES = [
  { id: "live", label: "Real time", days: 2 },
  { id: "week", label: "Weekly", days: 7 },
  { id: "month", label: "Monthly", days: 30 },
  { id: "year", label: "Yearly", days: 365 },
];
const KEY_METRICS = ["displaced", "deaths", "districts_affected"];

/** StatsCard (UI_SPEC.md §3.5): key figures, line chart over time, range tabs, marker at selectedTime. */
export default function StatsCard({ disaster, selectedTime }) {
  const [range, setRange] = useState("week");
  const days = RANGES.find((r) => r.id === range).days;
  const chartMetric = disaster.figures.displaced ? "displaced" : "districts_affected";
  const all = disaster.figures[chartMetric] ?? [];
  const end = new Date(disaster.snapshots.at(-1).at).getTime();
  const points = all.filter((p) => new Date(p.at).getTime() >= end - days * 86_400_000);
  const marker = snapshotAt(disaster, selectedTime).at;

  return (
    <section aria-labelledby="stats-card-title" className="glass glass-strong flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="stats-card-title" className="text-lg font-semibold">
          Trend analysis
          <span className="block text-xs font-normal text-muted-foreground">{disaster.title}</span>
        </h2>
        <div role="tablist" aria-label="Chart range" className="flex rounded-full border bg-card p-0.5">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={range === r.id}
              onClick={() => setRange(r.id)}
              className={`min-h-9 rounded-full px-3 text-xs font-medium ${range === r.id ? "bg-ink text-white dark:bg-mist dark:text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {KEY_METRICS.map((m) => {
          const { current } = figureAt(disaster, m, selectedTime);
          return (
            <div key={m} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{METRIC_BY_ID[m].label}</dt>
              <dd className="font-display text-2xl font-semibold tabular">{current ? formatNumber(current.value) : "–"}</dd>
              {current && <VerificationChip level={current.level} className="self-start" />}
            </div>
          );
        })}
      </dl>
      <TrendChart points={points} markerAt={marker} label={`${METRIC_BY_ID[chartMetric].label} over time`} height={120} />
    </section>
  );
}
