/**
 * Shared product vocabulary from docs/UI_SPEC.md and docs/DESIGN.md.
 * Color is reserved for meaning: severity and verification only (DESIGN.md §2).
 * Every chip pairs color with an icon shape and text, never color alone (DESIGN.md §11).
 */
import {
  Waves,
  Flame,
  Mountain,
  CloudLightning,
  Activity,
  Sun,
  CircleQuestionMark,
  Circle,
  TriangleAlert,
  Octagon,
  BadgeCheck,
  Calculator,
  CircleDashed,
} from "lucide-react";

/** Hazard chips for the report flow (UI_SPEC.md §5). `layer` links to the map layer ids. */
export const HAZARDS = [
  { id: "flood", label: "Flood", icon: Waves, layer: "floods" },
  { id: "fire", label: "Fire", icon: Flame, layer: "wildfires" },
  { id: "landslide", label: "Landslide", icon: Mountain, layer: null },
  { id: "storm", label: "Storm", icon: CloudLightning, layer: "hurricanes" },
  { id: "earthquake", label: "Earthquake", icon: Activity, layer: null },
  { id: "drought", label: "Drought", icon: Sun, layer: "droughts" },
  { id: "other", label: "Other", icon: CircleQuestionMark, layer: null },
];
export const HAZARD_BY_ID = Object.fromEntries(HAZARDS.map((h) => [h.id, h]));

/** Severity (DESIGN.md §3 status colors). */
export const SEVERITY = {
  watch: { label: "Watch", color: "var(--sev-watch)", icon: Circle },
  warning: { label: "Warning", color: "var(--sev-warning)", icon: TriangleAlert },
  critical: { label: "Critical", color: "var(--sev-critical)", icon: Octagon },
};
export const SEVERITY_ORDER = ["watch", "warning", "critical"];

/** Verification labels shown on every figure (DESIGN.md §2.3). */
export const VERIFICATION = {
  confirmed: {
    label: "Confirmed",
    color: "var(--ok)",
    icon: BadgeCheck,
    help: "Confirmed means verified by an official source.",
  },
  estimated: {
    label: "Estimated",
    color: "var(--est)",
    icon: Calculator,
    help: "Estimated means calculated from population data.",
  },
  unverified: {
    label: "Unverified",
    color: "var(--unv)",
    icon: CircleDashed,
    help: "Unverified means not yet checked by a reviewer.",
  },
};

/** Disaster status pill values (DESIGN.md §6). */
export const DISASTER_STATUS = {
  unverified: { label: "Unverified", color: "var(--unv)" },
  active: { label: "Active", color: "var(--sev-critical)" },
  contained: { label: "Contained", color: "var(--sev-warning)" },
  recovery: { label: "Recovery", color: "var(--water)" },
  closed: { label: "Closed", color: "var(--ash)" },
};

/** Figure metrics for stat buttons, in the order of UI_SPEC.md §4. */
export const METRICS = [
  { id: "deaths", label: "Deaths" },
  { id: "missing", label: "Missing" },
  { id: "injured", label: "Injured" },
  { id: "displaced", label: "Displaced" },
  { id: "homeless", label: "Homeless" },
  { id: "houses_damaged", label: "Houses damaged" },
  { id: "districts_affected", label: "Districts affected" },
];
export const METRIC_BY_ID = Object.fromEntries(METRICS.map((m) => [m.id, m]));

/** Report status values (UI_SPEC.md §5). */
export const REPORT_STATUS = {
  received: { label: "Received", text: "We have your report. It is waiting for a reviewer." },
  under_review: { label: "Under review", text: "A reviewer is checking your report against other information." },
  linked: { label: "Linked to disaster", text: "Your report matched a verified incident and was added to it." },
  not_published: {
    label: "Not published",
    text: "This report was not published. It did not match a verified incident.",
  },
};
