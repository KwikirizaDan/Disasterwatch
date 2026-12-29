"use client";
import {
  CalendarClock,
  Download,
  FileText,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import StatusPill from "@/components/dashboard/StatusPill";
import { RowActionsButton } from "@/components/dashboard/TableBits";
import { ACTIONS, DISPUTES, DOCUMENTS } from "../data";
import DemoTablePage from "./DemoTablePage";

const dateText = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const optionsOf = (rows, key, label = (v) => v) =>
  [...new Set(rows.map((r) => r[key]))]
    .sort()
    .map((v) => ({ value: v, label: label(v) }));
const words = (v) =>
  v.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
const NOW = new Date("2026-12-29T00:00:00");
const daysUntil = (iso) =>
  Math.round((new Date(`${iso}T00:00:00`) - NOW) / 86_400_000);

const col = (id, header, value, extra = {}) => ({
  id,
  header,
  accessorFn: value,
  sortFn: "text",
  meta: { label: header, ...extra.meta },
  ...extra,
});

/** A row's ⋯ menu with one demo action that explains itself. */
function DemoRowMenu({ name, label, icon: Icon = MoreHorizontal, message }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <RowActionsButton name={name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => toast.info(message)}>
          <Icon aria-hidden />
          {label}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
const actionsCol = (render) => ({
  id: "actions",
  header: () => <span className="sr-only">Actions</span>,
  enableSorting: false,
  enableHiding: false,
  meta: { headClassName: "w-12", className: "w-12 py-1 text-right" },
  cell: ({ row }) => render(row.original),
});

const DOCUMENT_COLUMNS = [
  col("title", "Document", (r) => r.title, {
    meta: { className: "max-w-80" },
    cell: ({ row }) => (
      <span className="flex min-w-0 items-center gap-2.5 font-medium">
        <FileText
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span className="truncate">{row.original.title}</span>
      </span>
    ),
  }),
  col("type", "Type", (r) => r.type),
  col("hazard", "Hazard", (r) => r.hazard),
  col("district", "District", (r) => r.district),
  col("date", "Date", (r) => r.date, {
    cell: ({ row }) => dateText(row.original.date),
    meta: { className: "font-mono text-[13px] tabular-nums" },
  }),
  col("status", "Status", (r) => r.status, {
    cell: ({ row }) => <StatusPill status={row.original.status} />,
  }),
  col("size", "Size", (r) => r.size, {
    meta: {
      className: "font-mono text-[13px] tabular-nums text-muted-foreground",
    },
  }),
  actionsCol((r) => (
    <DemoRowMenu
      name={r.title}
      label={`Download PDF (${r.pages} pages)`}
      icon={Download}
      message="Demo document: downloads arrive with the documents service."
    />
  )),
];

export function DocumentsBoard() {
  return (
    <DemoTablePage
      name="documents"
      title="Documents"
      info="Situation reports, briefs, plans and reviews. Drafts become public only after staff approve them."
      data={DOCUMENTS}
      columns={DOCUMENT_COLUMNS}
      kpis={[
        {
          label: "All documents",
          filter: {},
          info: "Every document in the library.",
        },
        {
          label: "Situation reports",
          filter: { type: "Situation report" },
          info: "Regular updates while an event is live.",
        },
        {
          label: "Published",
          filter: { status: "published" },
          info: "Approved and open to the public.",
        },
        {
          label: "Drafts",
          filter: { status: "draft" },
          info: "Waiting for staff approval.",
        },
      ]}
      filters={[
        {
          key: "type",
          label: "Filter by type",
          allLabel: "All types",
          options: optionsOf(DOCUMENTS, "type"),
        },
        {
          key: "hazard",
          label: "Filter by hazard",
          allLabel: "All hazards",
          options: optionsOf(DOCUMENTS, "hazard"),
        },
        {
          key: "status",
          label: "Filter by status",
          allLabel: "All statuses",
          options: optionsOf(DOCUMENTS, "status", words),
        },
      ]}
      search={(r) => `${r.title} ${r.district} ${r.type}`}
      csv={{
        header: [
          "Document",
          "Type",
          "Hazard",
          "District",
          "Date",
          "Status",
          "Pages",
        ],
        row: (r) => [
          r.title,
          r.type,
          r.hazard,
          r.district,
          r.date,
          r.status,
          r.pages,
        ],
      }}
      emptyText="No documents yet."
    />
  );
}

function Progress({ value, status }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress"
      >
        <span
          className={`block h-full rounded-full ${status === "blocked" ? "bg-destructive" : "bg-primary"}`}
          style={{ width: `${value}%` }}
        />
      </span>
      <span className="font-mono text-xs tabular-nums text-muted-foreground">
        {value}%
      </span>
    </span>
  );
}

const ACTION_COLUMNS = [
  col("action", "Action", (r) => r.action, {
    meta: { className: "max-w-96 whitespace-normal" },
    cell: ({ row }) => (
      <span className="flex flex-col gap-0.5">
        <span className="font-medium">{row.original.action}</span>
        {row.original.note && (
          <span className="text-xs text-destructive">{row.original.note}</span>
        )}
      </span>
    ),
  }),
  col("event", "Event", (r) => r.event, {
    meta: { className: "whitespace-normal" },
  }),
  col("owner", "Owner", (r) => r.owner, {
    meta: { className: "whitespace-normal" },
  }),
  col("due", "Due", (r) => r.due, {
    meta: { className: "font-mono text-[13px] tabular-nums" },
    cell: ({ row }) => {
      const d = daysUntil(row.original.due);
      const late = d < 0 && row.original.status !== "done";
      return (
        <span
          className={`inline-flex items-center gap-1.5 ${late ? "text-destructive" : ""}`}
        >
          <CalendarClock
            className="size-3.5 text-muted-foreground"
            aria-hidden
          />
          {d === 0
            ? "Today"
            : d === 1
              ? "Tomorrow"
              : dateText(row.original.due)}
        </span>
      );
    },
  }),
  col("progress", "Progress", (r) => r.progress, {
    sortFn: "basic",
    cell: ({ row }) => (
      <Progress value={row.original.progress} status={row.original.status} />
    ),
  }),
  col("status", "Status", (r) => r.status, {
    cell: ({ row }) => <StatusPill status={row.original.status} />,
  }),
  actionsCol((r) => (
    <DemoRowMenu
      name={r.action}
      label="Update progress"
      message="Demo action: progress updates arrive with the action plan service."
    />
  )),
];

export function ActionPlanBoard() {
  return (
    <DemoTablePage
      name="action-plan"
      title="Actions"
      info="Response actions for live events, who owns them and how far along they are."
      data={ACTIONS}
      columns={ACTION_COLUMNS}
      kpis={[
        {
          label: "Not started",
          filter: { status: "not_started" },
          info: "Agreed but nobody has begun.",
        },
        {
          label: "In progress",
          filter: { status: "in_progress" },
          info: "Under way.",
        },
        {
          label: "Blocked",
          filter: { status: "blocked" },
          info: "Stuck: the note on each says why.",
        },
        {
          label: "Done",
          filter: { status: "done" },
          info: "Finished and checked.",
        },
      ]}
      filters={[
        {
          key: "event",
          label: "Filter by event",
          allLabel: "All events",
          options: optionsOf(ACTIONS, "event"),
        },
        {
          key: "status",
          label: "Filter by status",
          allLabel: "All statuses",
          options: optionsOf(ACTIONS, "status", words),
        },
      ]}
      search={(r) => `${r.action} ${r.event} ${r.owner}`}
      csv={{
        header: ["Action", "Event", "Owner", "Due", "Progress %", "Status"],
        row: (r) => [r.action, r.event, r.owner, r.due, r.progress, r.status],
      }}
      emptyText="No actions yet."
    />
  );
}

const DISPUTE_COLUMNS = [
  col("item", "Item", (r) => r.item, {
    meta: { className: "max-w-72 whitespace-normal font-medium" },
  }),
  col("kind", "Kind", (r) => r.kind),
  col("reason", "Why it was flagged", (r) => r.reason, {
    meta: { className: "max-w-80 whitespace-normal text-muted-foreground" },
  }),
  col("raisedBy", "Raised by", (r) => r.raisedBy),
  col("raised", "Raised", (r) => r.raised, {
    cell: ({ row }) => dateText(row.original.raised),
    meta: { className: "font-mono text-[13px] tabular-nums" },
  }),
  col("status", "Status", (r) => r.status, {
    cell: ({ row }) => <StatusPill status={row.original.status} />,
  }),
  actionsCol((r) => (
    <DemoRowMenu
      name={r.item}
      label="Open the review"
      message="Demo item: reviews open here once the disputes service is live."
    />
  )),
];

export function DisputesBoard() {
  return (
    <DemoTablePage
      name="disputed-items"
      title="Disputed items"
      info="Reports, readings and events someone has questioned. Upheld means the item was wrong and was corrected or removed."
      data={DISPUTES}
      columns={DISPUTE_COLUMNS}
      kpis={[
        {
          label: "Open",
          filter: { status: "open" },
          info: "Flagged, not yet picked up.",
        },
        {
          label: "Under review",
          filter: { status: "under_review" },
          info: "A reviewer is checking it.",
        },
        {
          label: "Upheld",
          filter: { status: "upheld" },
          info: "The doubt was right: the item was corrected or removed.",
        },
        {
          label: "Resolved",
          filter: { status: "resolved" },
          info: "Checked and settled.",
        },
      ]}
      filters={[
        {
          key: "kind",
          label: "Filter by kind",
          allLabel: "All kinds",
          options: optionsOf(DISPUTES, "kind"),
        },
        {
          key: "status",
          label: "Filter by status",
          allLabel: "All statuses",
          options: optionsOf(DISPUTES, "status", words),
        },
      ]}
      search={(r) => `${r.item} ${r.reason} ${r.kind}`}
      csv={{
        header: [
          "Item",
          "Kind",
          "Why it was flagged",
          "Raised by",
          "Raised",
          "Status",
        ],
        row: (r) => [r.item, r.kind, r.reason, r.raisedBy, r.raised, r.status],
      }}
      emptyText="Nothing is disputed right now."
    />
  );
}
