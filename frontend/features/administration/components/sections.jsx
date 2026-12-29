"use client";
import Link from "next/link";
import PingDot from "@/components/dashboard/PingDot";
import StatusPill from "@/components/dashboard/StatusPill";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, Users } from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import { adminApi, keys } from "../api";
import ReviewReportDialog from "./ReviewReportDialog";
import AssignmentsDialog from "./AssignmentsDialog";

export { SECTIONS } from "../sections";

const EVENT_STATUSES = [
  "unverified",
  "active",
  "warning",
  "monitoring",
  "resolved",
  "closed",
  "false_alarm",
  "archived",
];
const RESPONSE_STATUSES = [
  "unassigned",
  "assigned",
  "acknowledged",
  "in_progress",
  "resolved",
  "closed",
  "cancelled",
];
const REPORT_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "flagged",
  "published",
  "withdrawn",
];
const ROLES = [
  "admin",
  "moderator",
  "responder",
  "reporter",
  "analyst",
  "viewer",
  "subscriber",
  "user",
];
const SEVERITY = {
  1: "1 · Low",
  2: "2 · Moderate",
  3: "3 · High",
  4: "4 · Severe",
};

const words = (value) => String(value ?? "").replaceAll("_", " ");
const opts = (list) => list.map((v) => ({ value: v, label: words(v) }));
const date = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" })
    : "—";

/** Coordinates must come as a pair: the API refuses one without the other. */
function pairCheck(values) {
  if ((values.latitude === null) !== (values.longitude === null))
    return "Enter both latitude and longitude, or neither.";
  return null;
}

const coordinateFields = [
  {
    name: "latitude",
    label: "Latitude",
    type: "number",
    step: "any",
    min: -90,
    max: 90,
  },
  {
    name: "longitude",
    label: "Longitude",
    type: "number",
    step: "any",
    min: -180,
    max: 180,
  },
];

const activeFilter = (noun) => ({
  param: "state",
  label: `Filter ${noun} by status`,
  allLabel: "Active and inactive",
  options: [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ],
  match: (row, value) => row.is_active === (value === "active"),
});

const SEVERITY_OPTIONS = Object.entries(SEVERITY).map(([value, label]) => ({
  value,
  label,
}));

const NONE = [];

/** Districts and categories feed the event and report forms and their filters. */
function useLookups() {
  const categories = useQuery({
    queryKey: [...keys.categories, "lookup"],
    queryFn: () => adminApi.list("/v1/categories", { include_inactive: true }),
    select: (data) => data.items,
  });
  const districts = useQuery({
    queryKey: [...keys.districts, "lookup"],
    queryFn: () => adminApi.list("/v1/districts", { active_only: false }),
    select: (data) => data.items,
  });
  // Recent events, newest first, to link field reports to.
  const events = useQuery({
    queryKey: [...keys.events, "lookup"],
    queryFn: () => adminApi.list("/v1/staff/events", { limit: 200 }),
    select: (data) => data.items.filter((e) => e.status !== "archived"),
  });
  return useMemo(
    () => ({
      categories: categories.data ?? NONE,
      districts: districts.data ?? NONE,
      events: events.data ?? NONE,
    }),
    [categories.data, districts.data, events.data],
  );
}

/** The config ResourcePanel needs for one staff section. */
export function useSectionConfig(section) {
  const { user, isAdmin } = useAuth();
  const lookups = useLookups();

  const configs = useMemo(() => {
    const activeCategories = lookups.categories
      .filter((c) => c.is_active)
      .map((c) => ({ value: c.id, label: c.name }));
    const activeDistricts = lookups.districts
      .filter((d) => d.is_active)
      .map((d) => ({ value: d.id, label: d.name }));
    const districtName = (id) =>
      lookups.districts.find((d) => d.id === id)?.name || "—";
    const allCategories = lookups.categories.map((c) => ({
      value: c.id,
      label: c.name,
    }));
    const allDistricts = lookups.districts.map((d) => ({
      value: d.id,
      label: d.name,
    }));

    return {
      events: {
        key: "events",
        label: "Events",
        noun: "Event",
        description:
          "Create and correct disasters. Saving never sends an alert: broadcasting stays a separate, approved step.",
        listPath: "/v1/staff/events",
        itemPath: (row) => `/v1/events/${row.id}`,
        createPath: "/v1/events",
        mode: "server",
        searchPlaceholder: "Search titles",
        filters: [
          {
            param: "status",
            label: "Filter events by status",
            allLabel: "All statuses",
            options: opts(EVENT_STATUSES),
          },
          {
            param: "severity",
            label: "Filter events by severity",
            allLabel: "All severities",
            options: SEVERITY_OPTIONS,
          },
          {
            param: "category_id",
            label: "Filter events by category",
            allLabel: "All categories",
            options: allCategories,
          },
        ],
        alsoRefresh: [["dashboard"]],
        kpis: [
          {
            label: "Total",
            params: {},
            info: "Every event that is not archived.",
          },
          {
            label: "Unverified",
            params: { status: "unverified" },
            info: "Events nobody has confirmed yet.",
          },
          {
            label: "Active",
            params: { status: "active" },
            info: "Confirmed events shown on public pages.",
          },
          {
            label: "Severe",
            params: { severity: "4" },
            info: "Events at the highest severity, level 4.",
          },
        ],
        emptyTitle: "No events yet.",
        canCreate: true,
        canEdit: true,
        canDelete: isAdmin,
        canDeleteRow: (row) => row.status !== "archived",
        rowName: (row) => row.title,
        toForm: (row) => ({
          ...row,
          category_id: row.category?.id,
          latitude: row.latitude ?? null,
          longitude: row.longitude ?? null,
        }),
        columns: [
          {
            label: "Title",
            className: "max-w-60 font-medium",
            value: (r) => r.title,
            // Events the public can see open their details page; the rest stay plain text.
            render: (r) =>
              r.is_active && !["archived", "false_alarm"].includes(r.status) ? (
                <Link href={`/events/${r.id}`} className="inline-flex max-w-full items-center gap-2.5 hover:underline">
                  <PingDot severity={r.severity} status={r.status} />
                  <span className="truncate">{r.title}</span>
                </Link>
              ) : (
                <span className="inline-flex max-w-full items-center gap-2.5">
                  <PingDot severity={r.severity} status={r.status} />
                  <span className="truncate">{r.title}</span>
                </span>
              ),
          },
          { label: "Category", render: (r) => r.category?.name },
          { label: "District", render: (r) => r.district?.name || "—" },
          { label: "Severity", render: (r) => SEVERITY[r.severity] },
          { label: "Status", render: (r) => <StatusPill status={r.status} /> },
          { label: "Date", render: (r) => date(r.event_date) },
        ],
        fields: [
          {
            name: "title",
            label: "Title",
            required: true,
            minLength: 3,
            maxLength: 500,
            wide: true,
          },
          {
            name: "category_id",
            label: "Category",
            type: "select",
            required: true,
            options: activeCategories,
          },
          {
            name: "district_id",
            label: "District",
            type: "select",
            options: activeDistricts,
            emptyLabel: "No district",
          },
          {
            name: "severity",
            label: "Severity",
            type: "select",
            numeric: true,
            required: true,
            defaultValue: 2,
            options: SEVERITY_OPTIONS,
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            required: true,
            defaultValue: "unverified",
            options: opts(EVENT_STATUSES),
          },
          {
            name: "event_date",
            label: "Event date",
            type: "date",
            required: true,
          },
          {
            name: "response_status",
            label: "Response",
            type: "select",
            required: true,
            defaultValue: "unassigned",
            options: opts(RESPONSE_STATUSES),
          },
          {
            name: "location_name",
            label: "Place name",
            maxLength: 255,
            wide: true,
          },
          ...coordinateFields,
          {
            name: "description",
            label: "Description",
            type: "textarea",
            maxLength: 10000,
          },
        ],
        validate: pairCheck,
        createHint:
          "New events start as unverified unless you choose another status.",
        rowMenu: [
          {
            key: "responders",
            label: "Responders",
            icon: Users,
            render: (row, close) => (
              <AssignmentsDialog
                event={row}
                canManage={isAdmin}
                onClose={close}
              />
            ),
          },
        ],
        steps: [
          {
            title: "What happened",
            fields: [
              "title",
              "category_id",
              "severity",
              "status",
              "event_date",
            ],
          },
          {
            title: "Where",
            fields: ["district_id", "location_name", "latitude", "longitude"],
          },
          { title: "Response", fields: ["response_status", "description"] },
        ],
        deleteCopy: {
          action: "Archive",
          done: "Event archived.",
          description:
            "It disappears from public pages. Its reports, confirmations and alert history are kept.",
        },
      },
      reports: {
        key: "reports",
        label: "Field reports",
        noun: "Report",
        description:
          "Review what people sent in, correct details, and remove reports that should not be kept.",
        listPath: "/v1/field-reports",
        itemPath: (row) => `/v1/field-reports/${row.id}`,
        mode: "server",
        searchPlaceholder: "Search titles and places",
        filters: [
          {
            param: "status",
            label: "Filter reports by status",
            allLabel: "All statuses",
            options: opts(REPORT_STATUSES),
          },
          {
            param: "severity",
            label: "Filter reports by severity",
            allLabel: "All severities",
            options: opts(["low", "medium", "high", "critical"]),
          },
          {
            param: "district_id",
            label: "Filter reports by district",
            allLabel: "All districts",
            options: allDistricts,
          },
        ],
        alsoRefresh: [["dashboard"]],
        kpis: [
          {
            label: "Total",
            params: {},
            info: "Every report people have sent.",
          },
          {
            label: "Pending",
            params: { status: "pending" },
            info: "Reports waiting for a decision.",
          },
          {
            label: "Approved",
            params: { status: "approved" },
            info: "Reports a reviewer accepted.",
          },
          {
            label: "Flagged",
            params: { status: "flagged" },
            info: "Reports set aside for a closer look.",
          },
        ],
        emptyTitle: "No field reports yet.",
        canCreate: false,
        canEdit: true,
        canDelete: isAdmin,
        rowName: (row) => row.title,
        columns: [
          {
            label: "Title",
            className: "max-w-60 truncate font-medium",
            render: (r) => r.title,
          },
          { label: "District", render: (r) => districtName(r.district_id) },
          {
            label: "Severity",
            render: (r) => <span className="capitalize">{r.severity}</span>,
          },
          { label: "Status", render: (r) => <StatusPill status={r.status} /> },
          { label: "Sent", render: (r) => date(r.submitted_at) },
        ],
        fields: [
          {
            name: "title",
            label: "Title",
            required: true,
            minLength: 5,
            maxLength: 255,
            wide: true,
          },
          {
            name: "district_id",
            label: "District",
            type: "select",
            required: true,
            options: activeDistricts,
          },
          {
            name: "severity",
            label: "Severity",
            type: "select",
            required: true,
            options: opts(["low", "medium", "high", "critical"]),
          },
          {
            name: "location_name",
            label: "Place name",
            maxLength: 255,
            wide: true,
          },
          ...coordinateFields,
          {
            name: "description",
            label: "Report text",
            type: "textarea",
            required: true,
            maxLength: 10000,
          },
          {
            name: "event_id",
            label: "Linked event",
            type: "select",
            options: lookups.events.map((e) => ({
              value: e.id,
              label: `${e.title} (${e.event_date})`,
            })),
            emptyLabel: "Not linked",
            wide: true,
            hint: "Once the report is approved and public, its photos show on this event's alert card.",
          },
        ],
        validate: pairCheck,
        rowMenu: [
          {
            key: "review",
            label: "Review",
            icon: ClipboardCheck,
            render: (row, close) => (
              <ReviewReportDialog report={row} onClose={close} />
            ),
          },
        ],
        steps: [
          { title: "Report", fields: ["title", "severity", "description"] },
          {
            title: "Where",
            fields: ["district_id", "location_name", "latitude", "longitude"],
          },
          { title: "Link", fields: ["event_id"] },
        ],
        deleteCopy: {
          action: "Delete",
          done: "Report deleted.",
          description:
            "The report and any reporter contact details are erased for good.",
        },
      },
      districts: {
        key: "districts",
        label: "Districts",
        noun: "District",
        description: "Areas that events, reports and forecasts belong to.",
        listPath: "/v1/districts",
        listParams: { active_only: false },
        itemPath: (row) => `/v1/districts/${row.id}`,
        mode: "client",
        searchPlaceholder: "Search name, code or region",
        filters: [activeFilter("districts")],
        kpis: [
          {
            label: "Total",
            params: {},
            info: "Every district, active or not.",
          },
          {
            label: "Active",
            params: { state: "active" },
            info: "Districts that receive forecasts and alerts.",
          },
          {
            label: "Inactive",
            params: { state: "inactive" },
            info: "Districts kept for history but switched off.",
          },
        ],
        emptyTitle:
          "No districts yet. Add one so events and reports can be placed.",
        canCreate: true,
        canEdit: true,
        canDelete: true,
        canDeleteRow: (row) => row.is_active,
        rowName: (row) => row.name,
        columns: [
          {
            label: "Name",
            className: "font-medium",
            value: (r) => r.name,
            render: (r) => r.name,
          },
          {
            label: "Code",
            value: (r) => r.code ?? "",
            render: (r) => r.code || "—",
          },
          {
            label: "Region",
            value: (r) => r.region ?? "",
            render: (r) => r.region || "—",
          },
          {
            label: "Population",
            render: (r) =>
              r.population != null ? r.population.toLocaleString() : "—",
          },
          {
            label: "Status",
            render: (r) => (
              <StatusPill status={r.is_active ? "active" : "inactive"} />
            ),
          },
        ],
        fields: [
          {
            name: "name",
            label: "Name",
            required: true,
            minLength: 2,
            maxLength: 120,
          },
          { name: "code", label: "Code", maxLength: 32 },
          { name: "region", label: "Region", maxLength: 120 },
          {
            name: "country_code",
            label: "Country code",
            required: true,
            defaultValue: "UG",
            pattern: "[A-Z]{2}",
            maxLength: 2,
            hint: "Two capital letters, for example UG.",
          },
          {
            name: "population",
            label: "Population",
            type: "number",
            min: 0,
            step: 1,
          },
          {
            name: "area_sq_km",
            label: "Area (km²)",
            type: "number",
            min: 0,
            step: "any",
          },
          ...coordinateFields,
          {
            name: "description",
            label: "Description",
            type: "textarea",
            maxLength: 5000,
          },
          {
            name: "is_active",
            label: "Active: show it in lists and allow new events",
            type: "checkbox",
            defaultValue: true,
          },
        ],
        validate: pairCheck,
        toForm: (row) => ({
          ...row,
          area_sq_km: row.area_sq_km != null ? Number(row.area_sq_km) : null,
        }),
        steps: [
          { title: "Name", fields: ["name", "code", "region", "country_code"] },
          {
            title: "Facts",
            fields: ["population", "area_sq_km", "latitude", "longitude"],
          },
          { title: "About", fields: ["description", "is_active"] },
        ],
        deleteCopy: {
          action: "Deactivate",
          done: "District deactivated.",
          description:
            "It is hidden from public lists. Events and reports already placed in it are kept. You can turn it back on with Edit.",
        },
      },
      categories: {
        key: "categories",
        label: "Categories",
        noun: "Category",
        description: "Hazard types used to sort events and alerts.",
        listPath: "/v1/categories",
        listParams: { include_inactive: true },
        itemPath: (row) => `/v1/categories/${row.id}`,
        mode: "client",
        searchPlaceholder: "Search name or slug",
        filters: [activeFilter("categories")],
        kpis: [
          {
            label: "Total",
            params: {},
            info: "Every hazard category, active or not.",
          },
          {
            label: "Active",
            params: { state: "active" },
            info: "Categories people can choose on forms.",
          },
          {
            label: "Inactive",
            params: { state: "inactive" },
            info: "Categories hidden from forms.",
          },
        ],
        emptyTitle: "No categories yet.",
        canCreate: true,
        canEdit: true,
        canDelete: true,
        rowName: (row) => row.name,
        columns: [
          {
            label: "Name",
            className: "font-medium",
            value: (r) => r.name,
            render: (r) => (
              <span className="flex items-center gap-2">
                {r.color && (
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: r.color }}
                    aria-hidden
                  />
                )}
                {r.name}
              </span>
            ),
          },
          {
            label: "Slug",
            value: (r) => r.slug,
            render: (r) => <code className="text-xs">{r.slug}</code>,
          },
          {
            label: "Status",
            render: (r) => (
              <StatusPill status={r.is_active ? "active" : "inactive"} />
            ),
          },
        ],
        fields: [
          {
            name: "name",
            label: "Name",
            required: true,
            minLength: 2,
            maxLength: 120,
          },
          {
            name: "slug",
            label: "Slug",
            createOnly: true,
            pattern: "[a-z0-9_\\-]+",
            maxLength: 140,
            hint: "Lowercase letters, numbers, - or _. Left empty, it is made from the name. It cannot change later.",
          },
          {
            name: "color",
            label: "Colour",
            maxLength: 20,
            placeholder: "#1f6feb",
          },
          { name: "icon", label: "Icon name", maxLength: 100 },
          {
            name: "description",
            label: "Description",
            type: "textarea",
            maxLength: 2000,
          },
          {
            name: "is_active",
            label: "Active: offer it for new events",
            type: "checkbox",
            defaultValue: true,
          },
        ],
        steps: [
          { title: "Name", fields: ["name", "slug", "color", "icon"] },
          { title: "About", fields: ["description", "is_active"] },
        ],
        deleteCopy: {
          action: "Delete",
          done: "Category deleted.",
          description:
            "Only unused categories can be deleted. If events use it, edit it and turn off “Active” instead.",
        },
      },
      users: {
        key: "users",
        label: "Users",
        noun: "User",
        description:
          "Roles decide what each person can do. Accounts are deactivated, never erased, so their history stays linked.",
        listPath: "/v1/admin/users",
        itemPath: (row) => `/v1/admin/users/${row.id}`,
        mode: "server",
        searchPlaceholder: "Search name or email",
        filters: [
          {
            param: "role",
            label: "Filter users by role",
            allLabel: "All roles",
            options: opts(ROLES),
          },
          {
            param: "active",
            label: "Filter users by status",
            allLabel: "Active and turned off",
            options: [
              { value: "true", label: "Active" },
              { value: "false", label: "Turned off" },
            ],
          },
        ],
        kpis: [
          { label: "Total", params: {}, info: "Every account." },
          {
            label: "Active",
            params: { active: "true" },
            info: "Accounts that can sign in.",
          },
          {
            label: "Turned off",
            params: { active: "false" },
            info: "Accounts that can no longer sign in.",
          },
          {
            label: "Admins",
            params: { role: "admin" },
            info: "Accounts with full access.",
          },
        ],
        emptyTitle: "No users yet.",
        canCreate: false,
        canEdit: true,
        canDelete: true,
        canDeleteRow: (row) => row.is_active && row.id !== user?.id,
        rowName: (row) => row.full_name || row.email || "this account",
        columns: [
          {
            label: "Name",
            className: "font-medium",
            render: (r) => r.full_name || "—",
          },
          { label: "Email", render: (r) => r.email || "Phone sign-in" },
          {
            label: "Role",
            render: (r) => <span className="capitalize">{r.role}</span>,
          },
          {
            label: "Status",
            render: (r) => (
              <StatusPill status={r.is_active ? "active" : "turned_off"} />
            ),
          },
          { label: "Joined", render: (r) => date(r.created_at) },
        ],
        fields: [
          { name: "full_name", label: "Full name", maxLength: 255 },
          { name: "organization", label: "Organization", maxLength: 255 },
          {
            name: "role",
            label: "Role",
            type: "select",
            required: true,
            options: opts(ROLES),
            hint: "You cannot remove your own admin role.",
          },
          {
            name: "is_active",
            label: "Account active: can sign in and use the API",
            type: "checkbox",
          },
        ],
        steps: [
          { title: "Person", fields: ["full_name", "organization"] },
          { title: "Access", fields: ["role", "is_active"] },
        ],
        deleteCopy: {
          action: "Deactivate",
          done: "Account turned off.",
          description:
            "They are signed out of the API at once. Their reports and assignments stay on record. Turn the account back on with Edit.",
        },
      },
    };
  }, [lookups, isAdmin, user]);

  return configs[section];
}
