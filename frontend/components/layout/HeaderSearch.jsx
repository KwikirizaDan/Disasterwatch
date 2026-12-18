import { Search } from "lucide-react";

/**
 * Search for places and disasters (UI_SPEC.md §3). A plain GET form to /search,
 * so it works without JavaScript and on slow connections.
 */
export default function HeaderSearch({ className = "" }) {
  return (
    <form action="/search" role="search" className={`relative ${className}`}>
      <label htmlFor="site-search" className="sr-only">
        Search places and disasters
      </label>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        id="site-search"
        name="q"
        type="search"
        placeholder="Search places and disasters"
        className="h-11 w-full rounded-full border bg-card pl-9 pr-3 text-sm placeholder:text-muted-foreground"
      />
    </form>
  );
}
