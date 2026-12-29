import { cn } from "cn";
import { SEVERITY } from "@/lib/vocab";

/** Event severity (1–4) in the public severity vocabulary: label and colour. */
export const EVENT_LEVEL = {
  1: { label: "Low", sev: "watch" },
  2: { label: "Moderate", sev: "watch" },
  3: { label: "High", sev: "warning" },
  4: { label: "Severe", sev: "critical" },
};
export const levelOf = (severity) => EVENT_LEVEL[severity] ?? EVENT_LEVEL[2];
export const severityColor = (severity) => SEVERITY[levelOf(severity).sev].color;

/** Events still unfolding; only these pulse. Resolved and closed ones show a still dot. */
const LIVE = new Set(["active", "warning", "monitoring", "unverified"]);
export const isLive = (status) => LIVE.has(status);

/**
 * A severity dot with rings that ripple out one after another while the event is live.
 * Decorative: the severity and status are always written next to it.
 */
export default function PingDot({ severity, status, size = 10, className }) {
  const live = isLive(status);
  return (
    <span aria-hidden className={cn("afd-ping", className)} style={{ "--c": severityColor(severity), "--s": `${size}px` }}>
      {live && (
        <>
          <span className="afd-ping-ring" />
          <span className="afd-ping-ring" />
          <span className="afd-ping-ring" />
        </>
      )}
      <span className="afd-ping-core" />
    </span>
  );
}
