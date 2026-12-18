"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CloudRain,
  Droplets,
  Layers,
  LocateFixed,
  Minus,
  Plus,
  Thermometer,
  Users,
  Waves,
} from "lucide-react";
import GlobalHeader from "@/components/layout/GlobalHeader";
import TrendChart from "@/components/afd/TrendChart";
import { RISK_CENTER } from "../lib/riskArea";

const RiskMap = dynamic(() => import("./RiskMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" aria-hidden />,
});

/** Floating stat bubbles, positioned over the map like the reference design. Sample values. */
const BUBBLES = [
  { icon: CloudRain, value: "18", unit: "mm", label: "Rainfall 24h", pos: "left-[22%] top-[20%]" },
  { icon: Thermometer, value: "23", unit: "°C", label: "Temperature", pos: "left-[37%] top-[42%]" },
  { icon: Droplets, value: "84", unit: "%", label: "Humidity", pos: "right-[30%] top-[14%]" },
  { icon: Waves, value: "3.2", unit: "m", label: "River level", pos: "right-[18%] top-[38%]" },
];

const TABS = ["Real time", "Weekly", "Monthly", "Yearly"];

// Sample series use a fixed anchor so server and browser render the same chart.
const LOADED_AT = Date.UTC(2026, 11, 18, 12);

function series(count, stepMs, start, fn) {
  return Array.from({ length: count }, (_, i) => ({ at: new Date(start + i * stepMs).toISOString(), value: fn(i) }));
}

/** Sample rainfall series per tab, until the forecast API is wired in. */
function useRainfall(tab) {
  return useMemo(() => {
    const today = new Date(LOADED_AT);
    today.setHours(8, 0, 0, 0);
    const t = today.getTime();
    const day = 86_400_000;
    switch (tab) {
      case "Weekly":
        return series(7, day, t - 6 * day, (i) => [12, 4, 0, 22, 31, 18, 9][i]);
      case "Monthly":
        return series(30, day, t - 29 * day, (i) => Math.max(0, Math.round(14 + 12 * Math.sin(i / 3) + (i % 5) * 2)));
      case "Yearly":
        return series(12, 30 * day, t - 11 * 30 * day, (i) => [60, 85, 140, 175, 120, 70, 55, 80, 95, 130, 150, 90][i]);
      default:
        return series(13, 3_600_000, t, (i) => Math.max(0, Math.round(6 + 5 * Math.sin(i / 1.6) + (i === 6 ? 7 : 0))));
    }
  }, [tab]);
}

function StatBubble({ icon: Icon, value, unit, label, pos }) {
  return (
    <div
      className={`glass glass-strong absolute hidden size-28 flex-col items-center justify-center text-center md:flex lg:size-32 ${pos}`}
      style={{ borderRadius: "999px" }}
    >
      <Icon className="mb-1 h-4 w-4 text-water" aria-hidden />
      <p className="font-display text-2xl font-semibold leading-none tabular-nums">
        {value}
        <span className="ml-0.5 text-sm font-medium">{unit}</span>
      </p>
      <p className="mt-1 text-[0.8125rem] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}

/** Solid surface for anything floating over the map: visible edge and shadow so it never blends in. */
const FLOAT = "bg-card border border-ink/15 shadow-[0_4px_16px_rgb(16_36_47/0.18)] dark:border-white/15";

function IconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-water dark:text-white ${FLOAT}`}
      {...props}
    >
      {children}
    </button>
  );
}

function Card({ title, action, className = "", children }) {
  return (
    <section className={`glass glass-strong flex flex-col p-4 ${className}`} aria-label={title}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function RainfallCard() {
  const [tab, setTab] = useState(TABS[0]);
  const points = useRainfall(tab);
  return (
    <Card
      title="Rainfall trend"
      action={
        <div role="tablist" aria-label="Period" className="flex rounded-full bg-muted p-0.5">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-full px-2.5 py-1 text-[0.8125rem] font-semibold uppercase tracking-wide ${
                tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      }
    >
      <div className="min-h-0 flex-1">
        <TrendChart points={points} label="Rainfall (mm)" markerAt={tab === "Real time" ? points[6]?.at : undefined} width={700} height={190} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Sample forecast / Kampala</p>
    </Card>
  );
}

function RiverFlowCard() {
  const dots = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  return (
    <Card title="River flow status">
      <div className="flex flex-1 items-center justify-between gap-4">
        <div>
          <p className="font-display text-5xl font-semibold leading-none tabular-nums">7.5</p>
          <p className="mt-1 text-sm text-muted-foreground">m³/s, Nakivubo channel</p>
        </div>
        <svg viewBox="0 0 120 120" className="size-32 shrink-0" role="img" aria-label="Flow speed 1.0 metres per second, steady">
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" strokeDasharray="2 5" />
          {dots.map((a, i) => (
            <circle key={i} cx={60 + 44 * Math.cos(a)} cy={60 + 44 * Math.sin(a)} r={i % 4 === 0 ? 5 : 2.5} fill={i % 4 === 0 ? "#2f8f5b" : "var(--line)"} />
          ))}
          <circle cx="60" cy="60" r="24" fill="var(--card)" stroke="var(--line)" />
          <text x="60" y="64" textAnchor="middle" className="fill-current text-[13px] font-semibold">1.0 m/s</text>
        </svg>
      </div>
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#2f8f5b]/10 px-3 py-2 text-sm">
        <Waves className="h-4 w-4 shrink-0 text-[#2f8f5b]" aria-hidden />
        <span>
          <strong className="font-semibold">Water level steady.</strong> Below the warning level.
        </span>
      </p>
    </Card>
  );
}

function ExposureCard() {
  const data = useMemo(() => {
    const t = LOADED_AT - 11 * 30 * 86_400_000;
    const step = 30 * 86_400_000;
    return [
      { label: "Current", color: "#2f8f5b", points: series(12, step, t, (i) => Math.round(80 + 40 * Math.sin(i / 1.8))) },
      { label: "Baseline", color: "#e3b505", points: series(12, step, t, (i) => Math.round(95 + 25 * Math.cos(i / 1.5))), dashed: true },
    ];
  }, []);
  return (
    <Card title="People in risk zones">
      <TrendChart series={data} label="Estimated people (thousands)" width={520} height={130} showLegend />
      <div className="mt-3 flex items-center gap-3 rounded-xl bg-ink p-3 text-white">
        <span className="flex size-9 items-center justify-center rounded-full bg-[#2f8f5b]">
          <Users className="h-4 w-4" aria-hidden />
        </span>
        <div>
          <p className="text-sm text-white/75">Estimated exposure</p>
          <p className="font-display text-xl font-semibold tabular-nums text-[#7fd1a0]">101,850</p>
        </div>
      </div>
    </Card>
  );
}

export default function RiskDashboard() {
  const [map, setMap] = useState(null);

  return (
    <div className="relative flex min-h-dvh flex-col gap-3 p-3 md:block md:h-dvh md:overflow-hidden md:p-0">
      <h1 className="sr-only">Action For Disaster dashboard</h1>

      {/* Map: full-bleed background on desktop, a tall block on phones. */}
      <div className="relative h-[55vh] overflow-hidden rounded-[var(--radius-panel)] md:absolute md:inset-0 md:h-auto md:rounded-none">
        <RiskMap onReady={setMap} />
      </div>

      <div className="md:absolute md:inset-x-4 md:top-4 md:z-[500]">
        <GlobalHeader />
      </div>

      {/* Above Leaflet's panes (z-index 400) and below the bars and cards (500). */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-[calc(18rem+1rem)] z-[450] hidden md:block">
        {BUBBLES.map((b) => (
          <StatBubble key={b.label} {...b} />
        ))}
      </div>

      {/* Severity legend, bottom-left over the map. */}
      <div className="glass glass-strong w-56 p-3 md:absolute md:bottom-[calc(18rem+2rem)] md:left-4 md:z-[500]">
        <div className="flex justify-between text-[0.8125rem] font-medium">
          <span>Low</span>
          <span>High</span>
        </div>
        <div className="mt-1 h-2.5 rounded-full" style={{ background: "linear-gradient(90deg,#7fb069,#e3b505,#e8710a,#c8261b)" }} aria-hidden />
        <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">Flood risk index · sample data</p>
      </div>

      {/* Map controls, right edge. */}
      <div className="absolute right-6 top-[62vh] z-[500] hidden flex-col gap-2 md:right-4 md:top-auto md:bottom-[calc(18rem+2rem)] md:flex">
        <Link href="/maps" aria-label="Map layers" title="Map layers" className={`flex size-11 items-center justify-center rounded-full text-ink hover:bg-muted dark:text-white ${FLOAT}`}>
          <Layers className="h-4 w-4" aria-hidden />
        </Link>
        <IconButton label="Back to Kampala" onClick={() => map?.setView(RISK_CENTER, 12)}>
          <LocateFixed className="h-4 w-4" aria-hidden />
        </IconButton>
        <IconButton label="Zoom in" onClick={() => map?.zoomIn()}>
          <Plus className="h-4 w-4" aria-hidden />
        </IconButton>
        <IconButton label="Zoom out" onClick={() => map?.zoomOut()}>
          <Minus className="h-4 w-4" aria-hidden />
        </IconButton>
      </div>

      {/* Bottom card row. */}
      <div className="grid gap-3 md:absolute md:inset-x-4 md:bottom-4 md:z-[500] md:h-72 md:grid-cols-[1.35fr_1fr_1fr] xl:grid-cols-12">
        <div className="h-full min-w-0 xl:col-span-5"><RainfallCard /></div>
        <div className="h-full min-w-0 xl:col-span-3"><RiverFlowCard /></div>
        <div className="h-full min-w-0 xl:col-span-4"><ExposureCard /></div>
      </div>
    </div>
  );
}
