import Link from "next/link";
import { MapPin, MoveUpRight } from "lucide-react";

/** Wordmark (BRAND.md). Lake Ink mark, Mist pin, orange reserved for the action arrow. */
export default function Logo() {
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-3" aria-label="Action For Disaster, home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-white shadow-sm" aria-hidden>
        <MapPin className="h-7 w-7 text-mist" strokeWidth={1.8} />
        <MoveUpRight className="absolute h-3.5 w-3.5 text-sev-warning" strokeWidth={3} />
      </span>
      <span className="hidden leading-tight min-[420px]:block">
        <span className="block font-display text-base font-bold tracking-tight text-ink dark:text-white">Action For Disaster</span>
        <span className="block text-xs text-muted-foreground">See risk. Take action.</span>
      </span>
    </Link>
  );
}
