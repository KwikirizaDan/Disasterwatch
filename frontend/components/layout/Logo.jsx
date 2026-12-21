import Link from "next/link";
import { MapPin, MoveUpRight } from "lucide-react";

/**
 * Wordmark (BRAND.md). Lake Ink mark, Mist pin, orange reserved for the action arrow.
 * `compact` folds the tagline away (used by the docked header on scroll).
 */
export default function Logo({ compact = false }) {
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-3" aria-label="Action For Disaster, home">
      <span
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl bg-inverse text-inverse-foreground shadow-sm transition-transform duration-300 ease-in motion-reduce:transition-none ${compact ? "scale-90" : ""}`}
        aria-hidden
      >
        <MapPin className="h-7 w-7 text-inverse-foreground" strokeWidth={1.8} />
        <MoveUpRight className="absolute h-3.5 w-3.5 text-sev-warning" strokeWidth={3} />
      </span>
      <span className="hidden leading-tight min-[420px]:block">
        <span className="block font-display text-base font-bold tracking-tight text-foreground">Action For Disaster</span>
        <span
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in motion-reduce:transition-none ${compact ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"}`}
        >
          <span className="block overflow-hidden text-xs text-muted-foreground">See risk. Take action.</span>
        </span>
      </span>
    </Link>
  );
}
