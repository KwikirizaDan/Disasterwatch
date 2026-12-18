import { SEVERITY, SEVERITY_ORDER } from "@/lib/vocab";

/**
 * Severity legend, low to high (DESIGN.md §3 status colors). The bar is a legend, not decoration,
 * and the three levels are also listed as text with their chip shapes.
 */
export default function SeverityLegend({ className = "", style }) {
  return (
    <figure className={`glass glass-strong w-56 px-3 py-2 ${className}`} style={{ borderRadius: "var(--radius-control)", ...style }}>
      <figcaption className="mb-1 flex justify-between text-xs font-medium">
        <span>Low</span>
        <span>Hazard severity</span>
        <span>High</span>
      </figcaption>
      <div
        className="h-2 rounded-full"
        aria-hidden
        style={{ background: "linear-gradient(90deg, var(--sev-watch), var(--sev-warning), var(--sev-critical))" }}
      />
      <ul className="mt-1.5 flex justify-between text-xs text-muted-foreground">
        {SEVERITY_ORDER.map((id) => {
          const { label, color, icon: Icon } = SEVERITY[id];
          return (
            <li key={id} className="flex items-center gap-1">
              <Icon className="h-3 w-3" style={{ color, fill: color }} aria-hidden />
              {label}
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
