"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  MapPinned,
  PanelBottomClose,
  PanelBottomOpen,
  Radio,
  TriangleAlert,
  Users,
  Waves,
} from "lucide-react";
import TimeDial from "@/components/afd/TimeDial";
import TrendChart from "@/components/afd/TrendChart";
import LiveStrip from "@/components/afd/LiveStrip";
import StatBubble from "@/components/afd/StatBubble";
import SeverityLegend from "@/components/afd/SeverityLegend";
import DemoDataNotice from "@/components/afd/DemoDataNotice";
import EmptyState from "@/components/afd/EmptyState";
import { SeverityChip, StatusPill, VerificationChip } from "@/components/afd/StatusChips";
import SiteHeader from "@/components/layout/SiteHeader";
import { formatDate, formatNumber } from "@/lib/format";
import { DISASTERS, latestVerifiedUpdate } from "@/features/disasters/data";
import { useSelectedTime } from "@/features/disasters/hooks/useSelectedTime";
import { figureAt, snapshotAt } from "@/features/disasters/lib/timeline";
import DisasterMap from "@/features/disasters/components/DisasterMap";
import StatsCard from "@/features/disasters/components/StatsCard";

/**
 * Home dashboard as specified in UI_SPEC.md §3 and DESIGN.md §5, styled after the reference
 * screenshot: full-bleed map, floating glass top bar, stat bubbles over the map, severity legend
 * bottom left, map controls on the right edge, and three frosted bottom cards
 * (trend analysis, time dial gauge, monitoring with a dark highlight sub-card for the disaster cover).
 */
export default function LiveDashboard({ disasters = DISASTERS }) {
  const active = disasters.filter((d) => d.status !== "closed");
  const [activeIdx, setActiveIdx] = useState(0);
  const [panelsOpen, setPanelsOpen] = useState(true);
  const [selectedTime, setSelectedTime] = useSelectedTime();
  const latest = latestVerifiedUpdate(active);

  if (!active.length) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="p-4">
          <EmptyState icon={Radio} title="No active disasters right now.">
            <span>
              <Link href="/report" className="underline">Report an incident</Link> or{" "}
              <Link href="/alerts" className="underline">subscribe for alerts</Link>.
            </span>
          </EmptyState>
        </main>
      </>
    );
  }

  const disaster = active[Math.min(activeIdx, active.length - 1)];
  const snap = snapshotAt(disaster, selectedTime);
  const displaced = figureAt(disaster, "displaced", selectedTime).current;
  const districts = figureAt(disaster, "districts_affected", selectedTime).current;
  const totalDistricts = active.reduce((n, d) => n + (figureAt(d, "districts_affected", "live").current?.value ?? 0), 0);
  const go = (delta) => {
    setActiveIdx((i) => (i + delta + active.length) % active.length);
    setSelectedTime("live");
  };

  const bubbles = [
    { icon: TriangleAlert, value: active.length, label: "Active disasters", pos: { left: "24%", top: "24%" } },
    { icon: Users, value: displaced ? formatNumber(displaced.value) : "–", label: "People displaced", pos: { left: "58%", top: "18%" } },
    { icon: MapPinned, value: districts ? districts.value : "–", label: "Districts affected", pos: { left: "36%", top: "42%" } },
    disaster.conditions
      ? { icon: CloudRain, value: disaster.conditions.rainfallMm24h, unit: "mm", label: "Rainfall, 24 h", sample: true, pos: { left: "68%", top: "38%" } }
      : null,
    disaster.conditions
      ? { icon: Waves, value: disaster.conditions.riverLevel, label: "River level", sample: true, pos: { left: "14%", top: "46%" } }
      : null,
  ].filter(Boolean);

  // Monitoring chart: two figure series for the selected disaster.
  const monitoring = [
    { label: "Displaced", points: disaster.figures.displaced ?? [], color: "var(--water)" },
    { label: "Homeless", points: disaster.figures.homeless ?? [], color: "var(--sev-warning)", dashed: true },
  ].filter((s) => s.points.length);

  return (
    <div className="afd-fullbleed flex flex-col" style={{ "--afd-cards-h": panelsOpen ? "330px" : "0px" }}>
      <div className="relative">
        <div className="absolute inset-x-0 top-0 z-40">
          <SiteHeader floating />
        </div>

        <main id="main" aria-label="Live disaster dashboard">
          <h1 className="sr-only">Live disaster map</h1>
          <DisasterMap disasters={active} className="h-[72dvh] min-h-[420px] lg:h-[100dvh] lg:min-h-[760px]" />

          {/* Live strip and alert badge under the floating top bar. */}
          <div className="pointer-events-none absolute inset-x-0 top-[5.75rem] z-10 hidden flex-col items-center gap-2 lg:flex">
            <LiveStrip update={latest} href={latest ? `/d/${latest.disaster.slug}` : "/live"} className="pointer-events-auto w-full max-w-md" />
            <p className="glass glass-strong pointer-events-auto flex items-center gap-2 px-3 py-1.5 text-sm font-medium" style={{ borderRadius: "var(--radius-chip)" }}>
              <TriangleAlert className="h-4 w-4 text-sev-warning" aria-hidden />
              {totalDistricts} districts affected
            </p>
          </div>

          {/* Stat bubbles over the map (large screens). Positions are screen anchored, not geocoded. */}
          <ul className="pointer-events-none absolute inset-0 z-10 hidden lg:block" aria-label={`Key figures for ${disaster.title}`}>
            {bubbles.map(({ pos, ...b }) => (
              <li key={b.label} className="absolute" style={pos}>
                <StatBubble {...b} />
              </li>
            ))}
          </ul>

          <SeverityLegend className="absolute left-4 z-10 hidden lg:block" style={{ bottom: "calc(var(--afd-cards-h) + 1.5rem)" }} />

          <button
            type="button"
            onClick={() => setPanelsOpen((o) => !o)}
            aria-expanded={panelsOpen}
            aria-controls="dashboard-cards"
            className="glass glass-strong absolute right-14 z-10 hidden min-h-11 items-center gap-2 px-3 text-sm font-medium lg:flex"
            style={{ borderRadius: "var(--radius-control)", bottom: "calc(var(--afd-cards-h) + 1.5rem)" }}
          >
            {panelsOpen ? <PanelBottomClose className="h-4 w-4" aria-hidden /> : <PanelBottomOpen className="h-4 w-4" aria-hidden />}
            {panelsOpen ? "Hide panels" : "Show panels"}
          </button>

          <div
            id="dashboard-cards"
            className={`${panelsOpen ? "lg:grid" : "lg:hidden"} grid gap-3 p-3 lg:absolute lg:bottom-4 lg:left-4 lg:right-14 lg:z-10 lg:h-[310px] lg:grid-cols-[1.25fr_auto_1fr] lg:p-0`}
          >
            <div className="flex flex-col gap-3 lg:hidden">
              <LiveStrip update={latest} href={latest ? `/d/${latest.disaster.slug}` : "/live"} />
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label={`Key figures for ${disaster.title}`}>
                {bubbles.map((b) => (
                  <li key={b.label} className="flex justify-center">
                    <StatBubble {...b} />
                  </li>
                ))}
              </ul>
              <SeverityLegend className="w-full" />
            </div>

            <StatsCard disaster={disaster} selectedTime={selectedTime} />

            {/* Gauge card: headline figure beside the radial time dial. */}
            <section aria-labelledby="gauge-title" className="glass glass-strong flex flex-col gap-2 p-4">
              <h2 id="gauge-title" className="text-lg font-semibold">
                Situation at selected time
              </h2>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="flex min-w-32 flex-col gap-1.5">
                  <p className="font-display text-[2.75rem] font-semibold leading-none tabular">
                    {displaced ? formatNumber(displaced.value) : "–"}
                  </p>
                  <p className="text-sm text-muted-foreground">people displaced</p>
                  {displaced && <VerificationChip level={displaced.level} className="self-start" />}
                  <SeverityChip severity={snap.severity} className="self-start" />
                  <p className="mt-1 max-w-40 rounded-[var(--radius-control)] bg-mist px-2 py-1.5 text-xs">{snap.label}</p>
                </div>
                <TimeDial steps={disaster.snapshots} value={selectedTime} onChange={setSelectedTime} label={`${disaster.title} timeline`} className="w-[184px]" />
              </div>
            </section>

            {/* Monitoring card with a dark highlight sub-card (the disaster cover, UI_SPEC.md §3.5). */}
            <section aria-labelledby="monitor-title" className="glass glass-strong flex min-h-0 flex-col gap-2 p-4">
              <h2 id="monitor-title" className="text-lg font-semibold">
                Monitoring
              </h2>
              <TrendChart series={monitoring} markerAt={snap.at} label={`Displaced and homeless people, ${disaster.title}`} height={96} />
              <div className="mt-auto flex items-center gap-2 rounded-[var(--radius-control)] bg-ink p-3 text-white">
                <button type="button" onClick={() => go(-1)} aria-label="Previous disaster" className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <Link href={`/d/${disaster.slug}`} className="min-w-0 flex-1 rounded-sm">
                  <p className="text-xs text-white/75" aria-live="polite">
                    Disaster {activeIdx + 1} of {active.length}
                  </p>
                  <p className="truncate font-display text-lg font-semibold">{disaster.title}</p>
                  <p className="flex items-center gap-1 truncate text-xs text-white/85">
                    {disaster.place} · from {formatDate(disaster.startedAt)}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  </p>
                </Link>
                <button type="button" onClick={() => go(1)} aria-label="Next disaster" className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* List alternative to the map (DESIGN.md §11). */}
      <section aria-labelledby="events-list" className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 lg:px-6">
        <h2 id="events-list" className="text-lg font-semibold">
          Events on the map
        </h2>
        <DemoDataNotice />
        <ul className="divide-y rounded-[var(--radius-control)] border bg-card">
          {active.map((d) => (
            <li key={d.id}>
              <Link href={`/d/${d.slug}`} className="flex min-h-11 flex-wrap items-center gap-3 px-4 py-3 hover:bg-muted">
                <span className="font-medium">{d.title}</span>
                <span className="text-sm text-muted-foreground">{d.place}</span>
                <span className="ml-auto flex gap-1.5">
                  <StatusPill status={d.status} />
                  <SeverityChip severity={d.severity} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
