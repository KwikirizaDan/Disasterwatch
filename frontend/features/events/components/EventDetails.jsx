"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, CircleQuestionMark, MapPin, MapPinOff, Send, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import DataTable, { PAGE_SIZE } from "@/components/dashboard/DataTable";
import Panel from "@/components/dashboard/Panel";
import PingDot, { isLive, levelOf } from "@/components/dashboard/PingDot";
import StatusPill from "@/components/dashboard/StatusPill";
import { photoSrc } from "@/lib/api";
import { apiQuery, withParams } from "@/lib/query";
import { HAZARD_BY_ID } from "@/lib/vocab";
import DistrictForecast from "./DistrictForecast";
import RelatedEvents from "./RelatedEvents";

// Leaflet needs `window`, so the map loads in the browser only.
const EventMap = dynamic(() => import("./EventMap"), { ssr: false, loading: () => <Skeleton className="h-full w-full rounded-none" /> });

const HAZARD_FOR_SLUG = { wildfire: "fire" };
const words = (v) => String(v ?? "").replaceAll("_", " ");
const dateText = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
const dateTimeText = (iso) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Where to centre the map: the event's own point, else its district's centre. */
function positionOf(event, d) {
  if (event.latitude != null && event.longitude != null) return { at: [event.latitude, event.longitude], exact: true };
  if (d?.latitude != null && d?.longitude != null) return { at: [d.latitude, d.longitude], exact: false };
  return null;
}

function Fact({ label, children }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </>
  );
}

/**
 * One event's page: header with its live ping, a map with the pulsing marker, the facts staff have
 * confirmed, reviewed photos, and other events in the same district. Public: no sign-in needed.
 */
export default function EventDetails({ id }) {
  const event = useQuery({ queryKey: ["events", "detail", id], queryFn: () => apiQuery(`/v1/events/${id}`), retry: (n, e) => !/not found/i.test(e.message) && n < 2 });
  const e = event.data;
  const districtId = e?.district?.id ?? e?.district_id;
  const nearby = useQuery({
    queryKey: ["events", "nearby", districtId],
    queryFn: () => apiQuery(withParams("/v1/events", { district_id: districtId, limit: 50 })),
    enabled: Boolean(districtId),
    select: (d) => d.items.filter((x) => x.id !== id),
  });
  const district = useQuery({
    queryKey: ["districts", "detail", districtId],
    queryFn: () => apiQuery(`/v1/districts/${districtId}`),
    enabled: Boolean(districtId) && (e?.latitude == null || e?.longitude == null),
  });
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: PAGE_SIZE });
  const columns = useMemo(
    () => [
      {
        id: "title",
        header: "Event",
        accessorFn: (r) => r.title,
        sortFn: "text",
        meta: { label: "Event", className: "max-w-72" },
        cell: ({ row }) => (
          <Link href={`/events/${row.original.id}`} className="inline-flex max-w-full items-center gap-2.5 font-medium hover:underline">
            <PingDot severity={row.original.severity} status={row.original.status} />
            <span className="truncate">{row.original.title}</span>
          </Link>
        ),
      },
      { id: "hazard", header: "Hazard", accessorFn: (r) => r.category?.name ?? "", sortFn: "text", meta: { label: "Hazard" } },
      { id: "severity", header: "Severity", accessorFn: (r) => r.severity, sortFn: "basic", cell: ({ row }) => levelOf(row.original.severity).label, meta: { label: "Severity" } },
      { id: "status", header: "Status", accessorFn: (r) => r.status, sortFn: "text", cell: ({ row }) => <StatusPill status={row.original.status} />, meta: { label: "Status" } },
      { id: "date", header: "Date", accessorFn: (r) => r.event_date, sortFn: "text", cell: ({ row }) => dateText(row.original.event_date), meta: { label: "Date", className: "tabular-nums" } },
    ],
    [],
  );

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: e.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied.");
      }
    } catch {
      /* The share sheet was dismissed. */
    }
  };

  if (event.isPending) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-[420px] w-full" />
      </div>
    );
  }
  if (event.isError) {
    const missing = /not found/i.test(event.error.message);
    return (
      <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-3 rounded-sm border bg-card p-8 text-center shadow-card">
        <p className="font-display text-lg font-semibold">{missing ? "This event is not available." : "The event could not load."}</p>
        <p className="text-sm text-muted-foreground">{missing ? "It may have been closed, archived or marked as a false alarm." : event.error.message}</p>
        <div className="flex gap-2">
          {!missing && (
            <Button variant="outline" onClick={() => event.refetch()}>
              Try again
            </Button>
          )}
          <Button asChild>
            <Link href="/alerts">See all alerts</Link>
          </Button>
        </div>
      </div>
    );
  }

  const hazard = HAZARD_BY_ID[HAZARD_FOR_SLUG[e.category?.slug] ?? e.category?.slug];
  const HazardIcon = hazard?.icon ?? CircleQuestionMark;
  const place = [e.location_name, e.district?.name].filter(Boolean).join(", ");
  const where = positionOf(e, district.data);
  const level = levelOf(e.severity);

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <Link href="/alerts" className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
        <ArrowLeft className="size-4" aria-hidden />
        All alerts
      </Link>

      <header className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-1 basis-80 flex-col gap-2">
          <div className="flex items-center gap-3">
            <PingDot severity={e.severity} status={e.status} size={14} />
            <h1 className="text-[26px] leading-tight font-semibold tracking-tight">{e.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <StatusPill status={e.status} />
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <HazardIcon className="size-4" strokeWidth={1.75} aria-hidden />
              {e.category?.name}
            </span>
            {place && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" aria-hidden />
                {place}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden />
              <time dateTime={e.event_date}>{dateText(e.event_date)}</time>
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={share}>
            <Share2 aria-hidden />
            Share
          </Button>
          <Button asChild>
            <Link href="/report">
              <Send aria-hidden />
              Report an update
            </Link>
          </Button>
        </div>
      </header>

      {e.status === "unverified" && (
        <p role="status" className="rounded-sm border border-sev-watch/40 bg-sev-watch/10 px-4 py-2 text-sm">
          Not yet confirmed. Staff are checking this event; details may change.
        </p>
      )}

      <div className="grid gap-3 lg:grid-cols-[7fr_3fr]">
        <Panel title="Where it is" info={where?.exact === false ? "No exact point was recorded, so the map shows the district centre." : "Satellite or street map of the event. Rings show the estimated reach unless staff have mapped the affected area; the marker pulses while the event is live."} bodyClassName="overflow-hidden p-0">
          {where ? (
            <div className="world-map h-[360px] lg:h-[480px] 2xl:h-[560px]">
              <EventMap position={where.at} severity={e.severity} status={e.status} hazard={e.category?.slug} area={e.affected_area_geojson} exact={where.exact} label={`Map of ${e.title}${place ? `, ${place}` : ""}`} zoom={where.exact ? 12 : 10} />
            </div>
          ) : (
            <div className="flex h-[360px] flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
              <MapPinOff className="size-6" aria-hidden />
              No map position was recorded for this event.
            </div>
          )}
        </Panel>

        <div className="flex flex-col gap-3">
          <Panel title="Summary">
            <p className="text-sm leading-relaxed whitespace-pre-line">{e.description || "Staff have not added a description yet."}</p>
          </Panel>
          <Panel title="Details" info="Figures here come from verified staff, never from automated tools.">
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <Fact label="Severity">
                <span className="inline-flex items-center gap-2">
                  <PingDot severity={e.severity} status={e.status} size={8} />
                  {e.severity} · {level.label}
                </span>
              </Fact>
              <Fact label="Response">
                <span className="capitalize">{words(e.response_status)}</span>
              </Fact>
              <Fact label="Confirmations">{e.verification_count}</Fact>
              {e.dispute_count > 0 && <Fact label="Disputes">{e.dispute_count}</Fact>}
              {where?.exact && (
                <Fact label="Position">
                  <span className="tabular-nums">
                    {e.latitude.toFixed(4)}, {e.longitude.toFixed(4)}
                  </span>
                </Fact>
              )}
              <Fact label="Updated">{dateTimeText(e.updated_at)}</Fact>
            </dl>
            {isLive(e.status) && <p className="mt-3 text-xs text-muted-foreground">Live: this page shows the latest confirmed details.</p>}
          </Panel>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[3fr_2fr]">
        {districtId ? <DistrictForecast districtId={districtId} districtName={e.district?.name} /> : <div className="hidden lg:block" />}
        <RelatedEvents id={id} />
      </div>

      <Panel title={`Photos (${e.photos.length})`} info="Only photos from reports a reviewer approved and made public.">
        {e.photos.length ? (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
            {e.photos.map((url, i) => (
              <li key={url} className="overflow-hidden rounded-sm border">
                <a href={photoSrc(url)} target="_blank" rel="noreferrer" className="block focus-visible:outline-2 focus-visible:outline-ring">
                  {/* eslint-disable-next-line @next/next/no-img-element -- reviewed report photo served by the API */}
                  <img src={photoSrc(url)} alt={`Photo ${i + 1} sent with a reviewed report`} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No reviewed photos yet. Photos appear once a reviewer approves a report about this event.</p>
        )}
      </Panel>

      {districtId && (
        <DataTable
          mode="client"
          title={`More in ${e.district?.name ?? "this district"}`}
          info="Other active events in the same district."
          showColumns={false}
          label={`More events in ${e.district?.name ?? "this district"}`}
          columns={columns}
          data={nearby.data ?? []}
          pagination={pagination}
          onPaginationChange={setPagination}
          loading={nearby.isPending}
          fetching={nearby.isFetching}
          error={nearby.isError ? nearby.error.message : ""}
          onRetry={() => nearby.refetch()}
          empty="No other active events in this district."
        />
      )}
    </div>
  );
}
