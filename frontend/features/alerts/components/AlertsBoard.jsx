"use client";
import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { CalendarDays, ChevronLeft, ChevronRight, CircleQuestionMark, Images, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PingDot, { EVENT_LEVEL as LEVEL } from "@/components/dashboard/PingDot";
import { FIELD } from "@/features/auth/components/AuthScreen";
import { photoSrc } from "@/lib/api";
import { apiQuery, withParams } from "@/lib/query";
import { HAZARD_BY_ID, SEVERITY } from "@/lib/vocab";

const PER_PAGE = 12;

/** Category slugs whose hazard icon has a different id. */
const HAZARD_FOR_SLUG = { wildfire: "fire" };

const dateText = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

function SeverityChip({ level, status }) {
  const meta = LEVEL[level] ?? LEVEL[2];
  const sev = SEVERITY[meta.sev];
  const Icon = sev.icon;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-background/95 px-2 py-1 text-xs font-semibold text-foreground shadow-sm">
      <PingDot severity={level} status={status} size={8} className="mx-0.5" />
      <Icon className="size-3.5" style={{ color: sev.color, fill: sev.color }} strokeWidth={1.75} aria-hidden />
      {meta.label}
    </span>
  );
}

function AlertCard({ event }) {
  const hazard = HAZARD_BY_ID[HAZARD_FOR_SLUG[event.category?.slug] ?? event.category?.slug];
  const HazardIcon = hazard?.icon ?? CircleQuestionMark;
  const sevColor = SEVERITY[(LEVEL[event.severity] ?? LEVEL[2]).sev].color;
  const place = event.district?.name || event.location_name;
  const photo = event.photos?.[0];

  return (
    <li className="group relative flex flex-col overflow-hidden rounded-sm border bg-card shadow-card transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="relative aspect-[16/9] bg-muted">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- reviewed report photo served by the API
          <img src={photoSrc(photo)} alt={`Photo sent with a reviewed report about ${event.title}`} className="size-full object-cover" loading="lazy" />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2" style={{ backgroundColor: `color-mix(in oklab, ${sevColor} 14%, var(--card))` }}>
            <HazardIcon className="size-10 text-foreground/70" strokeWidth={1.5} aria-hidden />
            <span className="text-xs text-muted-foreground">No reviewed photos yet</span>
          </div>
        )}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
          <SeverityChip level={event.severity} status={event.status} />
          {event.status === "unverified" && (
            <span className="rounded-sm bg-background/95 px-2 py-1 text-xs font-medium text-foreground shadow-sm">Not yet confirmed</span>
          )}
        </div>
        {event.photos?.length > 1 && (
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-sm bg-background/95 px-2 py-1 text-xs font-medium shadow-sm">
            <Images className="size-3.5" aria-hidden />
            {event.photos.length} photos
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <HazardIcon className="size-3.5" strokeWidth={1.75} aria-hidden />
          {event.category?.name ?? "Hazard"}
        </p>
        <h2 className="line-clamp-2 font-display text-base leading-snug font-semibold">
          {/* The whole card is the link: the ::after covers it, so the title stays the accessible name. */}
          <Link href={`/events/${event.id}`} className="outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline">
            {event.title}
          </Link>
        </h2>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm text-muted-foreground">
          {place && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" aria-hidden />
              {place}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden />
            <time dateTime={event.event_date}>{dateText(event.event_date)}</time>
          </span>
        </div>
      </div>
    </li>
  );
}

/**
 * Public alerts as cards: the active events, newest first. Photos come only from field reports a
 * reviewer approved and made public (see backend `_attach_public_photos`).
 */
export default function AlertsBoard() {
  const [page, setPage] = useState(0);
  const [severity, setSeverity] = useState("");
  const [category, setCategory] = useState("");

  const categories = useQuery({ queryKey: ["categories", "public"], queryFn: () => apiQuery("/v1/categories"), select: (d) => d.items });
  const params = { limit: PER_PAGE, offset: page * PER_PAGE, severity: severity || undefined, category: category || undefined };
  const alerts = useQuery({
    queryKey: ["alerts", params],
    queryFn: () => apiQuery(withParams("/v1/events", params)),
    placeholderData: keepPreviousData,
  });

  const total = alerts.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const narrowed = Boolean(severity || category);

  return (
    <div className="flex flex-col gap-5">
      <div role="search" className="flex flex-wrap items-center gap-2">
        <label htmlFor="alerts-hazard" className="sr-only">
          Hazard type
        </label>
        <select
          id="alerts-hazard"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(0);
          }}
          className={cn(FIELD, "h-9 w-auto bg-card py-1.5")}
        >
          <option value="">All hazards</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <label htmlFor="alerts-severity" className="sr-only">
          Severity
        </label>
        <select
          id="alerts-severity"
          value={severity}
          onChange={(e) => {
            setSeverity(e.target.value);
            setPage(0);
          }}
          className={cn(FIELD, "h-9 w-auto bg-card py-1.5")}
        >
          <option value="">Any severity</option>
          <option value="3">High or severe</option>
          <option value="4">Severe only</option>
        </select>
        <span className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {alerts.isPending ? "" : `${total} active alert${total === 1 ? "" : "s"}`}
        </span>
      </div>

      {alerts.isError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-sm border bg-card p-4 text-sm">
          <span className="text-destructive">Alerts could not load: {alerts.error.message}</span>
          <Button variant="outline" size="sm" onClick={() => alerts.refetch()}>
            Try again
          </Button>
        </div>
      ) : alerts.isPending ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="overflow-hidden rounded-sm border bg-card">
              <Skeleton className="aspect-[16/9] w-full rounded-none" />
              <div className="flex flex-col gap-2 p-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </li>
          ))}
        </ul>
      ) : alerts.data.items.length === 0 ? (
        <div className="rounded-sm border bg-card p-8 text-center shadow-card">
          <p className="font-semibold">{narrowed ? "No alerts match these filters." : "No active alerts right now."}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {narrowed ? "Try another hazard or severity." : "Alerts appear here once staff confirm an event. You can still report what you see."}
          </p>
        </div>
      ) : (
        <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", alerts.isPlaceholderData && "opacity-60")} aria-busy={alerts.isFetching}>
          {alerts.data.items.map((event) => (
            <AlertCard key={event.id} event={event} />
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Alert pages" className="flex items-center justify-center gap-3 text-sm">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeft aria-hidden />
            Newer
          </Button>
          <span className="font-medium">
            Page {page + 1} of {pages}
          </span>
          <Button variant="outline" size="sm" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>
            Older
            <ChevronRight aria-hidden />
          </Button>
        </nav>
      )}
    </div>
  );
}
