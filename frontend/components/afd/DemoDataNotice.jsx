import { Info } from "lucide-react";

/**
 * Shown wherever a screen renders fixture data instead of API data, so sample figures are
 * never mistaken for real, verified information (DESIGN.md §2.3 "Say how sure we are").
 */
export default function DemoDataNotice({ className = "", children }) {
  return (
    <p role="note" className={`flex items-start gap-2 rounded-[var(--radius-control)] border bg-card px-3 py-2 text-xs text-muted-foreground ${className}`}>
      <Info className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>
        {children ?? "Sample data for layout and review. These are not real incidents or verified figures. The page switches to live data when the API endpoints are available."}
      </span>
    </p>
  );
}
