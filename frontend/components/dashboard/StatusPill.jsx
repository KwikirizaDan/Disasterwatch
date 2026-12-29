import { Ban, CircleCheck, CircleDashed, Clock, Eye, Flag, TriangleAlert, XCircle } from "lucide-react";
import { cn } from "cn";

/** Tone and icon per status, so a state never relies on colour alone. */
const TONES = {
  good: { icon: CircleCheck, className: "text-primary" },
  watch: { icon: Clock, className: "text-sev-watch" },
  warn: { icon: TriangleAlert, className: "text-sev-warning" },
  bad: { icon: XCircle, className: "text-destructive" },
  muted: { icon: CircleDashed, className: "text-muted-foreground" },
};
const STATUSES = {
  // Events
  active: { tone: "good" },
  warning: { tone: "warn" },
  monitoring: { tone: "watch", icon: Eye },
  unverified: { tone: "watch" },
  resolved: { tone: "muted", icon: CircleCheck },
  closed: { tone: "muted", icon: CircleCheck },
  false_alarm: { tone: "muted", icon: Ban, label: "False alarm" },
  archived: { tone: "muted" },
  // Reports
  pending: { tone: "watch" },
  approved: { tone: "good" },
  published: { tone: "good" },
  rejected: { tone: "bad" },
  flagged: { tone: "warn", icon: Flag },
  withdrawn: { tone: "muted" },
  // Documents
  draft: { tone: "muted" },
  // Action plan
  not_started: { tone: "muted", label: "Not started" },
  in_progress: { tone: "watch", icon: Clock, label: "In progress" },
  done: { tone: "good", label: "Done" },
  blocked: { tone: "bad", icon: Ban, label: "Blocked" },
  // Disputes
  open: { tone: "warn", icon: Flag },
  under_review: { tone: "watch", icon: Eye, label: "Under review" },
  upheld: { tone: "bad", label: "Upheld" },
  // Records and accounts
  inactive: { tone: "muted" },
  turned_off: { tone: "bad", icon: Ban, label: "Turned off" },
};

/**
 * The portal's status label: a bordered pill with an icon. Pass a known `status` (event, report,
 * record) or your own `tone` and `children`.
 */
export default function StatusPill({ status, tone, icon, children, className }) {
  const known = STATUSES[status] ?? {};
  const t = TONES[tone ?? known.tone ?? "muted"];
  const Icon = icon ?? known.icon ?? t.icon;
  const label = children ?? known.label ?? String(status ?? "").replaceAll("_", " ");
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border bg-background px-2 py-0.5 text-xs font-medium whitespace-nowrap capitalize", className)}>
      <Icon className={cn("size-3.5", t.className)} aria-hidden />
      {label}
    </span>
  );
}
