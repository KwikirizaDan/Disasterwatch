"use client";
import { useMemo } from "react";
import { barY, defineChart } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import "./charts.css";

/**
 * Thin vertical bars (TanStack Charts), each a light bar for the whole with a dark bar for the
 * part drawn over it from the baseline. `rows` are `{ name, total, part }`.
 */
export default function SplitBarChart({ rows, label, description, totalLabel, partLabel, height = 260, sort = true }) {
  // Rankings sort largest first; time series (`sort={false}`) keep their order.
  const sorted = useMemo(() => (sort ? [...rows].sort((a, b) => b.total - a.total) : rows), [rows, sort]);
  const definition = useMemo(() => {
    const text = (d) => `${d.name}\n${totalLabel}: ${d.total}\n${partLabel}: ${d.part}`;
    return defineChart(
      {
        marks: [
          barY(sorted, { x: "name", y: "total", key: "name", fill: "var(--afd-dot-rest)", maxThickness: 10, radius: { end: 3 } }),
          barY(sorted, { x: "name", y: "part", key: "name", fill: "var(--afd-dot-strong)", maxThickness: 10, radius: { end: 3 } }),
        ],
        scales: {
          x: { scale: scaleBand().domain(sorted.map((d) => d.name)).padding(0.3), axis: { line: false, ticks: { size: 0 } } },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: { strokeDasharray: "2 4" },
            axis: { line: false, ticks: { count: 4, size: 0, format: (v) => (Number.isInteger(v) ? String(v) : "") } },
          },
        },
      },
      { tooltip: { use: tooltip, format: (p) => text(p.datum) } },
    );
  }, [sorted, totalLabel, partLabel]);
  return <Chart className="afd-chart w-full" definition={definition} height={height} initialWidth={360} ariaLabel={label} ariaDescription={description} />;
}
