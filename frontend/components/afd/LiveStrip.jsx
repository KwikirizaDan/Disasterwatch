import Link from "next/link";
import { ChevronRight } from "lucide-react";
import RelativeTime from "./RelativeTime";

/** Latest verified update; tap opens the disaster (UI_SPEC.md §3.2). */
export default function LiveStrip({ update, href, className = "" }) {
  if (!update) return null;
  return (
    <Link
      href={href}
      className={`glass glass-strong flex min-h-11 items-center gap-3 px-4 py-2 text-sm ${className}`}
      style={{ borderRadius: "var(--radius-chip)" }}
    >
      <span className="flex items-center gap-2 font-semibold">
        <span className="afd-live-dot h-2.5 w-2.5 rounded-full bg-ok" aria-hidden />
        Live update
      </span>
      <span className="min-w-0 flex-1 truncate">{update.text}</span>
      <span className="hidden whitespace-nowrap text-xs text-muted-foreground sm:inline">
        <RelativeTime iso={update.at} />
      </span>
      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
    </Link>
  );
}
