"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Download, Eye, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import DotMatrixChart from "@/components/charts/DotMatrixChart";
import SplitBarChart from "@/components/charts/SplitBarChart";
import DataTable, { PAGE_SIZE } from "@/components/dashboard/DataTable";
import KpiCard, { KpiGrid } from "@/components/dashboard/KpiCard";
import Panel from "@/components/dashboard/Panel";
import PingDot from "@/components/dashboard/PingDot";
import StatusPill from "@/components/dashboard/StatusPill";
import { PageHeading, PanelMenuButton, RowActionsButton, SearchField } from "@/components/dashboard/TableBits";
import { downloadCsv } from "@/lib/csv";
import { useAuth } from "@/features/auth/AuthContext";
import { apiQuery, withParams } from "@/lib/query";

const LIST_LIMIT = 200;
const SPARK_DAYS = 14;
/** Chart ranges: days covered, days per column, and how often to label a column. */
const RANGES = {
  "14d": { days: 14, per: 1, tickEvery: 2, label: "14 days" },
  "30d": { days: 30, per: 1, tickEvery: 5, label: "30 days" },
  "90d": { days: 90, per: 2, tickEvery: 7, label: "90 days" },
};
const SEVERITY = { 1: "Low", 2: "Moderate", 3: "High", 4: "Severe" };
const SEVERITY_DOT = { 1: "bg-muted-foreground", 2: "bg-sev-watch", 3: "bg-sev-warning", 4: "bg-sev-critical" };
const isHigh = (e) => e.severity >= 3;
const byEventDay = (e) => e.event_date;

/** A date as YYYY-MM-DD in local time, matching the API's `event_date`. */
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const shortDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

/** Items per day for the last `days` days, oldest first. `dayOf` gives an item's YYYY-MM-DD. */
function perDay(items, dayOf, days) {
  const counts = new Map();
  for (let i = days - 1; i >= 0; i--) counts.set(isoDay(daysAgo(i)), 0);
  for (const item of items) {
    const day = dayOf(item);
    if (counts.has(day)) counts.set(day, counts.get(day) + 1);
  }
  return [...counts.values()];
}

/** This week against the week before, from a 14-day series. */
function weekOnWeek(series) {
  const sum = (a) => a.reduce((n, v) => n + v, 0);
  return sum(series.slice(-7)) - sum(series.slice(-14, -7));
}

/** The ⋯ menu on a chart panel. */
function ChartMenu({ label, onDownload, disabled }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <PanelMenuButton label={`More for ${label}`} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onDownload} disabled={disabled}>
          <Download aria-hidden />
          Download data as CSV
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Portal home: headline counts with 14-day bars, events over time as a dot matrix, a breakdown by
 * hazard type, and the latest events. Every figure is a count of records in the database.
 */
export default function Overview() {
  const { user, isStaff } = useAuth();
  const [range, setRange] = useState("30d");
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState({});
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: PAGE_SIZE });

  const counts = useQuery({
    queryKey: ["dashboard", "counts"],
    queryFn: async () => {
      const total = (path, params) => apiQuery(withParams(path, { ...params, limit: 1 })).then((d) => d.total);
      const [active, high, districts] = await Promise.all([
        total("/v1/events"),
        total("/v1/events", { severity: 3 }),
        apiQuery("/v1/districts").then((d) => d.total ?? d.items.length),
      ]);
      return { active, high, districts };
    },
  });
  const timeline = useQuery({
    queryKey: ["dashboard", "timeline"],
    queryFn: () => apiQuery(withParams("/v1/events", { date_from: isoDay(daysAgo(89)), limit: LIST_LIMIT })),
  });
  const unverified = useQuery({
    queryKey: ["dashboard", "unverified"],
    queryFn: () => apiQuery(withParams("/v1/staff/events", { status: "unverified", limit: LIST_LIMIT })),
    enabled: isStaff,
  });
  const pending = useQuery({
    queryKey: ["dashboard", "pending-reports"],
    queryFn: () => apiQuery(withParams("/v1/field-reports", { status: "pending", limit: LIST_LIMIT })),
    enabled: isStaff,
  });

  const events = useMemo(() => timeline.data?.items ?? [], [timeline.data]);
  const sparks = useMemo(
    () => ({
      all: perDay(events, byEventDay, SPARK_DAYS),
      high: perDay(events.filter(isHigh), byEventDay, SPARK_DAYS),
      unverified: perDay(unverified.data?.items ?? [], byEventDay, SPARK_DAYS),
      pending: perDay(pending.data?.items ?? [], (r) => isoDay(new Date(r.submitted_at)), SPARK_DAYS),
    }),
    [events, unverified.data, pending.data],
  );

  const { days, per, tickEvery } = RANGES[range];
  const buckets = useMemo(() => {
    const strong = perDay(events.filter(isHigh), byEventDay, days);
    const all = perDay(events, byEventDay, days);
    const out = [];
    for (let i = 0; i < days; i += per) {
      const start = isoDay(daysAgo(days - 1 - i));
      const end = isoDay(daysAgo(Math.max(0, days - i - per)));
      const s = strong.slice(i, i + per).reduce((n, v) => n + v, 0);
      const a = all.slice(i, i + per).reduce((n, v) => n + v, 0);
      out.push({ key: start, tick: shortDate(start), title: per === 1 ? shortDate(start) : `${shortDate(start)} – ${shortDate(end)}`, strong: s, rest: a - s });
    }
    return out;
  }, [events, days, per]);
  const inRange = buckets.reduce((n, b) => n + b.strong + b.rest, 0);
  const highInRange = buckets.reduce((n, b) => n + b.strong, 0);
  const byHazard = useMemo(() => {
    const first = isoDay(daysAgo(days - 1));
    const rows = new Map();
    for (const e of events) {
      if (e.event_date < first) continue;
      const name = e.category?.name ?? "Uncategorised";
      const row = rows.get(name) ?? { name, total: 0, part: 0 };
      row.total += 1;
      if (isHigh(e)) row.part += 1;
      rows.set(name, row);
    }
    return [...rows.values()];
  }, [events, days]);

  const c = counts.data;
  const cards = [
    { label: "Active events", value: c?.active, href: "/alerts", spark: sparks.all, change: weekOnWeek(sparks.all), info: "Verified events and events under watch. The bars are new events per day over the last 14 days." },
    { label: "High or severe", value: c?.high, href: "/alerts", spark: sparks.high, change: weekOnWeek(sparks.high), info: "Active events at severity 3 or 4. The bars are new ones per day over the last 14 days." },
    ...(isStaff
      ? [
          { label: "Awaiting verification", value: unverified.data?.total, href: "/admin/events", spark: sparks.unverified, change: weekOnWeek(sparks.unverified), info: "Events nobody has confirmed yet, by the date they happened.", failed: unverified.isError },
          { label: "Reports to review", value: pending.data?.total, href: "/admin/reports", spark: sparks.pending, change: weekOnWeek(sparks.pending), info: "Field reports with no decision yet, by the day they were sent.", failed: pending.isError },
        ]
      : [
          { label: "New this week", value: timeline.isPending ? undefined : sparks.all.slice(-7).reduce((n, v) => n + v, 0), href: "/alerts", spark: sparks.all, change: weekOnWeek(sparks.all), info: "Active events dated in the last 7 days." },
          { label: "Districts covered", value: c?.districts, href: "/maps", info: "Areas with forecasts and alerts." },
        ]),
  ];

  const columns = useMemo(
    () => [
      {
        id: "title",
        header: "Event",
        accessorFn: (r) => r.title,
        sortFn: "text",
        meta: { label: "Event", searchable: true, className: "max-w-72" },
        cell: ({ row }) => (
          <Link href={`/events/${row.original.id}`} className="inline-flex max-w-full items-center gap-2.5 font-medium hover:underline">
            <PingDot severity={row.original.severity} status={row.original.status} />
            <span className="truncate">{row.original.title}</span>
          </Link>
        ),
      },
      { id: "category", header: "Hazard", accessorFn: (r) => r.category?.name ?? "", sortFn: "text", meta: { label: "Hazard", searchable: true } },
      {
        id: "district",
        header: "District",
        accessorFn: (r) => r.district?.name || r.location_name || "",
        sortFn: "text",
        cell: ({ getValue }) => getValue() || "—",
        meta: { label: "District", searchable: true },
      },
      {
        id: "severity",
        header: "Severity",
        accessorFn: (r) => r.severity,
        sortFn: "basic",
        meta: { label: "Severity" },
        cell: ({ row }) => (
          <span className="inline-flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${SEVERITY_DOT[row.original.severity]}`} aria-hidden />
            {SEVERITY[row.original.severity]}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        accessorFn: (r) => r.status,
        sortFn: "text",
        meta: { label: "Status" },
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      { id: "date", header: "Date", accessorFn: (r) => r.event_date, sortFn: "text", cell: ({ row }) => shortDate(row.original.event_date), meta: { label: "Date", className: "tabular-nums" } },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        meta: { headClassName: "w-12", className: "w-12 text-right" },
        cell: ({ row }) => (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <RowActionsButton name={row.original.title} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/events/${row.original.id}`}>
                  <Eye aria-hidden />
                  Open details
                </Link>
              </DropdownMenuItem>
              {isStaff && (
                <DropdownMenuItem asChild>
                  <Link href="/admin/events">
                    <Pencil aria-hidden />
                    Edit in Events
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [isStaff],
  );

  const selected = events.filter((e) => selection[e.id]);
  const exportRows = selected.length ? selected : events;
  const exportCsv = () =>
    downloadCsv(
      `events-${isoDay(new Date())}.csv`,
      ["Event", "Hazard", "District", "Severity", "Status", "Date"],
      exportRows.map((r) => [r.title, r.category?.name, r.district?.name || r.location_name, SEVERITY[r.severity], r.status, r.event_date]),
    );
  const today = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageHeading
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"}`}
        actions={
          <>
            <span className="inline-flex h-8 items-center gap-2 rounded-sm border bg-card px-3 text-sm">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
              <span className="tabular-nums">{today}</span>
            </span>
            <Button size="sm" onClick={exportCsv} disabled={exportRows.length === 0}>
              <Download aria-hidden />
              {selected.length ? `Export ${selected.length} selected` : "Export CSV"}
            </Button>
          </>
        }
      />

      <KpiGrid>
        {cards.map((card) => (
          <KpiCard key={card.label} {...card} failed={card.failed || counts.isError} />
        ))}
      </KpiGrid>
      {counts.isError && (
        <p role="alert" className="text-sm text-destructive">
          Counts could not load: {counts.error.message}
        </p>
      )}

      <div className="grid gap-3 @4xl/main:grid-cols-[2fr_1fr]">
        <Panel
          title="Events over time"
          info="Active events by the date they happened. Dark squares are high or severe."
          actions={
            <ChartMenu
              label="events over time"
              disabled={!buckets.length}
              onDownload={() =>
                downloadCsv(`events-over-time-${isoDay(new Date())}.csv`, ["From", "High or severe", "Low or moderate"], buckets.map((b) => [b.key, b.strong, b.rest]))
              }
            />
          }
        >
          <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="flex items-baseline gap-2 text-sm text-muted-foreground">
              Events
              <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">{timeline.isPending ? "…" : inRange}</span>
            </p>
            <ToggleGroup type="single" value={range} onValueChange={(v) => v && setRange(v)} size="sm" aria-label="Time range" className="ml-auto gap-0.5 rounded-sm bg-muted p-0.5 ring-1 ring-border">
              {Object.entries(RANGES).map(([key, r]) => (
                <ToggleGroupItem key={key} value={key} className="h-7 rounded-sm px-3 text-xs text-muted-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-xs">
                  {r.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          {timeline.isError ? (
            <p role="alert" className="py-10 text-center text-sm text-destructive">
              The timeline could not load: {timeline.error.message}
            </p>
          ) : timeline.isPending ? (
            <Skeleton className="h-[260px] w-full" />
          ) : (
            <DotMatrixChart
              legend={
                <ul className="afd-chart flex items-center gap-4 text-xs text-muted-foreground" aria-label="Legend">
              <li className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[2px] bg-[var(--afd-dot-strong)]" aria-hidden />
                High or severe
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[2px] bg-[var(--afd-dot-rest)]" aria-hidden />
                Low or moderate
              </li>
            </ul>
              }
              buckets={buckets}
              tickEvery={tickEvery}
              strongLabel="High or severe"
              restLabel="Low or moderate"
              label={`Active events over the last ${RANGES[range].label}`}
              description={inRange === 0 ? `No active events in the last ${RANGES[range].label}.` : `${inRange} active events in the last ${RANGES[range].label}, ${highInRange} of them high or severe.`}
            />
          )}
          {timeline.data?.total > LIST_LIMIT && (
            <p className="mt-1 text-xs text-muted-foreground">
              Showing the latest {LIST_LIMIT} of {timeline.data.total} events.
            </p>
          )}
        </Panel>

        <Panel
          title="By hazard type"
          info="Active events per hazard in the same range. The dark part is high or severe."
          actions={
            <ChartMenu
              label="events by hazard type"
              disabled={!byHazard.length}
              onDownload={() => downloadCsv(`events-by-hazard-${isoDay(new Date())}.csv`, ["Hazard", "All events", "High or severe"], byHazard.map((r) => [r.name, r.total, r.part]))}
            />
          }
        >
          <p className="text-sm text-muted-foreground">Hazards in the last {RANGES[range].label}</p>
          <p className="mb-3 font-mono text-2xl font-semibold tracking-tight tabular-nums">{timeline.isPending ? "…" : byHazard.length}</p>
          {timeline.isPending ? (
            <Skeleton className="h-[220px] w-full" />
          ) : timeline.isError ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Not available.</p>
          ) : byHazard.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No active events in this range.</p>
          ) : (
            <SplitBarChart
              rows={byHazard}
              height={220}
              totalLabel="All events"
              partLabel="High or severe"
              label={`Active events by hazard type, last ${RANGES[range].label}`}
              description={byHazard.map((r) => `${r.name}: ${r.total}, ${r.part} high or severe`).join("; ")}
            />
          )}
        </Panel>
      </div>

      <DataTable
        mode="client"
        title="Latest events"
        info="Active events from the last 90 days. Tick rows to export only those."
        actions={
          <>
            <SearchField
              label="Search latest events"
              placeholder="Search events"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagination((p) => ({ ...p, pageIndex: 0 }));
              }}
            />
            {isStaff && (
              <Button variant="outline" size="sm" asChild className="bg-card">
                <Link href="/admin/events">Manage events</Link>
              </Button>
            )}
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <PanelMenuButton label="More for latest events" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={exportCsv} disabled={exportRows.length === 0}>
                  <Download aria-hidden />
                  {selected.length ? `Export ${selected.length} selected` : "Export all as CSV"}
                </DropdownMenuItem>
                {selected.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setSelection({})}>Clear selection</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
        showColumns={false}
        selectable
        rowSelection={selection}
        onRowSelectionChange={setSelection}
        label="Latest events"
        columns={columns}
        data={events}
        globalFilter={search}
        pagination={pagination}
        onPaginationChange={setPagination}
        loading={timeline.isPending}
        fetching={timeline.isFetching}
        error={timeline.isError ? timeline.error.message : ""}
        onRetry={() => timeline.refetch()}
        empty={search ? "No events match that search." : "No active events in the last 90 days."}
      />
    </div>
  );
}
