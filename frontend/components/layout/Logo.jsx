import Link from "next/link";

/**
 * The Action For Disaster mark (docs/BRAND.md): a location pin drawn as a risk contour, with the
 * hazard point at its centre and the orange action arrow rising out through the rings.
 * Colours come from theme tokens, so the mark follows any palette change.
 */
export function LogoMark({ className = "h-11 w-11" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden focusable="false">
      <rect width="48" height="48" rx="14" fill="var(--primary)" />
      {/* Pin outline: the outer risk contour. */}
      <path
        d="M24 40.5 14.6 27.1A11.5 11.5 0 1 1 33.4 27.1Z"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner contour and the hazard point. */}
      <circle cx="24" cy="20.5" r="6" fill="none" stroke="var(--primary-foreground)" strokeOpacity="0.7" strokeWidth="1.8" />
      <circle cx="24" cy="20.5" r="2.4" fill="var(--primary-foreground)" />
      {/* Action arrow: a tile-coloured cut first, so it reads cleanly across the rings. */}
      <path d="M26.6 17.9 34.5 10" stroke="var(--primary)" strokeWidth="5.5" strokeLinecap="round" />
      <path
        d="M26.6 17.9 34.5 10M29.4 10h5.1v5.1"
        fill="none"
        stroke="var(--sev-warning)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Home link with the mark only. The accessible name carries the brand name. `compact` shrinks it when the header docks. */
export default function Logo({ compact = false }) {
  return (
    <Link
      href="/"
      aria-label="Action For Disaster, home"
      title="Action For Disaster"
      className="flex shrink-0 items-center rounded-[14px] shadow-[var(--shadow-float)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <LogoMark
        className={`h-11 w-11 transition-transform duration-300 ease-in motion-reduce:transition-none ${compact ? "scale-90" : ""}`}
      />
    </Link>
  );
}
