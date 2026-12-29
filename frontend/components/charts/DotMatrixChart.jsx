"use client";
import { useMemo } from "react";
import { cell, defineChart } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react";
import { scaleBand } from "@tanstack/charts/scales/band";
import { tooltip } from "@tanstack/charts/tooltip";
import "./charts.css";

const HEIGHT = 260;
/** The plot is about this wide on a desktop; used only to keep squares roughly square. */
const TYPICAL_WIDTH = 700;

/**
 * A dot-matrix column chart (TanStack Charts `cell` marks): one column per bucket, stacked
 * squares from the bottom, the `strong` part first and the rest lighter above it.
 *
 * `buckets` are `{ key, tick, title, strong, rest }`. Each square stands for `step` items, chosen
 * so the busiest column fits; the caption says what one square is worth.
 */
export default function DotMatrixChart({ buckets, label, description, strongLabel, restLabel, tickEvery = 1, legend }) {
  const { cells, rows, step } = useMemo(() => {
    const cols = Math.max(1, buckets.length);
    const rows = Math.min(24, Math.max(6, Math.round(HEIGHT / (TYPICAL_WIDTH / cols))));
    const peak = Math.max(0, ...buckets.map((b) => b.strong + b.rest));
    const step = Math.max(1, Math.ceil(peak / rows));
    const cells = [];
    for (const b of buckets) {
      const total = b.strong + b.rest;
      const filled = total === 0 ? 0 : Math.max(1, Math.round(total / step));
      const strong = b.strong === 0 ? 0 : Math.min(filled, Math.max(1, Math.round(b.strong / step)));
      for (let r = 0; r < rows; r++) {
        const kind = r < strong ? "strong" : r < filled ? "rest" : "empty";
        cells.push({ id: `${b.key}:${r}`, x: b.key, y: r, kind, bucket: b });
      }
    }
    return { cells, rows, step };
  }, [buckets]);

  const definition = useMemo(() => {
    const keys = buckets.map((b) => b.key);
    const tickKeys = keys.filter((_, i) => i % tickEvery === 0);
    const ticks = Object.fromEntries(buckets.map((b) => [b.key, b.tick]));
    const rowsTop = Array.from({ length: rows }, (_, i) => rows - 1 - i);
    const yTicks = rowsTop.filter((r) => (r + 1) % Math.ceil(rows / 4) === 0);
    const of = (kind) => cells.filter((c) => c.kind === kind);
    const mark = (kind, fill) => cell(of(kind), { x: "x", y: "y", key: "id", fill, inset: 1, radius: 1.5 });
    return defineChart(
      {
        marks: [
          mark("empty", "var(--afd-dot-empty)"),
          mark("rest", "var(--afd-dot-rest)"),
          mark("strong", "var(--afd-dot-strong)"),
        ],
        scales: {
          x: {
            scale: scaleBand().domain(keys).padding(0),
            axis: { line: false, ticks: { values: tickKeys, size: 0, format: (k) => ticks[k] ?? "" } },
          },
          y: {
            scale: scaleBand().domain(rowsTop).padding(0),
            axis: { line: false, ticks: { values: yTicks, size: 0, format: (r) => String((r + 1) * step) } },
          },
        },
      },
      {
        tooltip: {
          use: tooltip,
          format: (p) => {
            const b = p.datum.bucket;
            return `${b.title}\n${strongLabel}: ${b.strong}\n${restLabel}: ${b.rest}`;
          },
        },
      },
    );
  }, [buckets, cells, rows, step, tickEvery, strongLabel, restLabel]);

  return (
    <figure className="flex flex-col gap-2">
      <Chart className="afd-chart w-full" definition={definition} height={HEIGHT} initialWidth={TYPICAL_WIDTH} ariaLabel={label} ariaDescription={description} />
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{step === 1 ? "Each square is one event." : `Each square is up to ${step} events.`}</span>
        {legend}
      </figcaption>
    </figure>
  );
}
