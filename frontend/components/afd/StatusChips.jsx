/**
 * StatusPill, SeverityChip, VerificationChip and HazardLabel (UI_SPEC.md §8).
 * Each pairs text with a shape and color; severity colors are never used as text color
 * on a severity background (DESIGN.md §3 contrast rules).
 */
import { DISASTER_STATUS, HAZARD_BY_ID, SEVERITY, VERIFICATION } from "@/lib/vocab";

const chip = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border bg-card px-2.5 py-0.5 text-xs font-medium text-foreground";

export function StatusPill({ status, className = "" }) {
  const s = DISASTER_STATUS[status] ?? DISASTER_STATUS.unverified;
  return (
    <span className={`${chip} ${className}`}>
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
      <span>
        <span className="sr-only">Status: </span>
        {s.label}
      </span>
    </span>
  );
}

export function SeverityChip({ severity, className = "" }) {
  const s = SEVERITY[severity] ?? SEVERITY.watch;
  const Icon = s.icon;
  return (
    <span className={`${chip} ${className}`}>
      <Icon className="h-3.5 w-3.5" style={{ color: s.color, fill: s.color }} strokeWidth={1.75} aria-hidden />
      <span>
        <span className="sr-only">Severity: </span>
        {s.label}
      </span>
    </span>
  );
}

export function VerificationChip({ level, className = "" }) {
  const v = VERIFICATION[level] ?? VERIFICATION.unverified;
  const Icon = v.icon;
  return (
    <span className={`${chip} ${className}`} title={v.help}>
      <Icon className="h-3.5 w-3.5" style={{ color: v.color }} strokeWidth={1.75} aria-hidden />
      {v.label}
    </span>
  );
}

export function HazardLabel({ hazard, className = "" }) {
  const h = HAZARD_BY_ID[hazard] ?? HAZARD_BY_ID.other;
  const Icon = h.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm text-muted-foreground ${className}`}>
      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      {h.label}
    </span>
  );
}
