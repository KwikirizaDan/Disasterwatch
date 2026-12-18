"use client";

import { useState } from "react";
import Link from "next/link";
import { FileDown, History, Send, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import TimeDial from "@/components/afd/TimeDial";
import DemoDataNotice from "@/components/afd/DemoDataNotice";
import EmptyState from "@/components/afd/EmptyState";
import { HazardLabel, SeverityChip, StatusPill } from "@/components/afd/StatusChips";
import { formatDate, formatDateTime } from "@/lib/format";
import { METRICS, METRIC_BY_ID } from "@/lib/vocab";
import { useSelectedTime } from "../hooks/useSelectedTime";
import { figureAt, filterToTime, snapshotAt } from "../lib/timeline";
import DisasterMap from "./DisasterMap";
import StatButton from "./StatButton";
import FigureSheet from "./FigureSheet";
import Gallery from "./Gallery";
import UpdateFeed from "./UpdateFeed";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "stats", label: "Stats" },
  { id: "gallery", label: "Gallery" },
  { id: "updates", label: "Updates" },
];

/**
 * Disaster details page (UI_SPEC.md §4, DESIGN.md §5 "Disaster page").
 * Desktop: map left (70%), glass side panel right (30%), stat buttons and dial below.
 * Mobile: map, scrubber, then tabs Overview, Stats, Gallery, Updates.
 */
export default function DisasterDetails({ disaster }) {
  const [selectedTime, setSelectedTime] = useSelectedTime();
  const [tab, setTab] = useState("overview");
  const [sheet, setSheet] = useState(null);
  const live = selectedTime === "live";
  const snap = snapshotAt(disaster, selectedTime);
  const updates = filterToTime(disaster.updates, disaster, selectedTime);
  const media = filterToTime(disaster.media, disaster, selectedTime);
  const show = (id) => `${tab === id ? "" : "hidden"} lg:block`;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: disaster.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch {
      /* Share sheet dismissed. */
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {!live && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border bg-ink px-4 py-2 text-sm text-white">
          <span className="flex items-center gap-2">
            <History className="h-4 w-4" aria-hidden />
            Viewing {formatDateTime(snap.at)} UTC.
          </span>
          <button type="button" onClick={() => setSelectedTime("live")} className="min-h-11 font-semibold underline underline-offset-4">
            Return to live
          </button>
        </div>
      )}

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-xl font-semibold tracking-tight">{disaster.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={disaster.status} />
            <SeverityChip severity={snap.severity} />
            <span className="hidden sm:contents">
              <HazardLabel hazard={disaster.hazard} />
              <span className="text-sm text-muted-foreground">
                {disaster.place} · started {formatDate(disaster.startedAt)}
              </span>
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="lg" className="min-h-11" onClick={share}>
            <Share2 aria-hidden />
            Share
          </Button>
          <Button variant="outline" size="lg" className="min-h-11" disabled title="Situation reports need staff approval first (FR-15)">
            <FileDown aria-hidden />
            Export sitrep
          </Button>
        </div>
      </header>

      <DemoDataNotice />

      <div className="grid gap-4 lg:grid-cols-[7fr_3fr]">
        <section aria-label="Disaster map" className="overflow-hidden rounded-[var(--radius-panel)] border">
          <DisasterMap disasters={[disaster]} className="h-[50dvh] min-h-[320px] lg:h-[62dvh]" />
        </section>

        <div className="lg:hidden">
          <div className="glass glass-strong p-4">
            <TimeDial steps={disaster.snapshots} value={selectedTime} onChange={setSelectedTime} label="Disaster timeline" />
          </div>
          <div role="tablist" aria-label="Disaster sections" className="mt-4 grid grid-cols-4 rounded-full border bg-card p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-h-11 rounded-full text-sm font-medium ${tab === t.id ? "bg-ink text-white dark:bg-mist dark:text-foreground" : "text-muted-foreground"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <aside aria-label="Disaster information" className="glass glass-strong flex flex-col gap-5 p-4 lg:max-h-[62dvh] lg:overflow-y-auto">
          <section className={show("overview")} aria-labelledby="dd-summary">
            <h2 id="dd-summary" className="text-lg font-semibold">
              Summary
            </h2>
            <p className="mt-1 text-sm">{disaster.summary}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {disaster.place} · started {formatDate(disaster.startedAt)}
            </p>
          </section>
          <section className={show("gallery")} aria-labelledby="dd-gallery">
            <h2 id="dd-gallery" className="mb-2 text-lg font-semibold">
              Gallery <span className="text-sm font-normal text-muted-foreground">({media.length})</span>
            </h2>
            <Gallery items={media} />
          </section>
          <section className={show("updates")} aria-labelledby="dd-updates">
            <h2 id="dd-updates" className="mb-2 text-lg font-semibold">
              Latest updates
            </h2>
            <UpdateFeed updates={updates} />
          </section>
          <section className={show("overview")} aria-labelledby="dd-response">
            <h2 id="dd-response" className="mb-2 text-lg font-semibold">
              Response
            </h2>
            {disaster.response.length ? (
              <ul className="flex flex-col gap-2 text-sm">
                {disaster.response.map((r) => (
                  <li key={r.who}>
                    <span className="font-medium">{r.who}</span>
                    <span className="text-muted-foreground"> · {r.what}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Users} title="No response reported yet" />
            )}
          </section>
          <div className={show("overview")}>
            <Button asChild size="lg" className="min-h-11 w-full">
              <Link href={`/report?disaster=${disaster.slug}`}>
                <Send aria-hidden />
                Report an update
              </Link>
            </Button>
          </div>
        </aside>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <section aria-labelledby="dd-figures" className={show("stats")}>
          <h2 id="dd-figures" className="sr-only">
            Figures at the selected time
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
            {METRICS.map((m) => (
              <StatButton key={m.id} label={m.label} figure={figureAt(disaster, m.id, selectedTime)} onOpen={() => setSheet(m.id)} />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Estimated means calculated from population data. Confirmed means verified by an official source.
          </p>
        </section>
        <div className="glass glass-strong hidden p-4 lg:block">
          <TimeDial steps={disaster.snapshots} value={selectedTime} onChange={setSelectedTime} label="Disaster timeline" />
        </div>
      </div>

      <FigureSheet
        open={!!sheet}
        onOpenChange={(o) => !o && setSheet(null)}
        label={sheet ? METRIC_BY_ID[sheet].label : ""}
        figure={sheet ? figureAt(disaster, sheet, selectedTime) : null}
        markerAt={snap.at}
      />
    </div>
  );
}
