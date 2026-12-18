/**
 * Site navigation (docs/UI_SPEC.md §1 and §3, docs/DESIGN.md §5).
 *
 * The top bar carries the public product areas: Overview, Map, Alerts, Report.
 * "Live map" is the doc-spec full-screen dashboard; "Maps" is the existing map style gallery.
 * Everything else lives in the footer or behind sign-in.
 *
 * The previous header items (Disasters, Climate Issues, Solutions, ...) are still exported as
 * `NAV_ITEMS` from `features/dashboard/data.js`; nothing imports them from here.
 */
import { Home, Radar, Map, BellRing, Send } from "lucide-react";

export const PRIMARY_NAV = [
  { label: "Overview", href: "/", icon: Home, match: (p) => p === "/" },
  { label: "Live map", href: "/live", icon: Radar, match: (p) => p === "/live" || p.startsWith("/d/") },
  { label: "Maps", href: "/maps", icon: Map, match: (p) => p.startsWith("/maps") },
  { label: "Alerts", href: "/alerts", icon: BellRing, match: (p) => p.startsWith("/alerts") || p === "/my" },
  { label: "Report", href: "/report", icon: Send, match: (p) => p.startsWith("/report") },
];

export const FOOTER_NAV = [
  {
    heading: "Product",
    links: [
      { label: "Live map", href: "/live" },
      { label: "Report an incident", href: "/report" },
      { label: "Subscribe to alerts", href: "/alerts" },
      { label: "My places", href: "/my" },
    ],
  },
  {
    heading: "For organizations",
    links: [
      { label: "Developers and API", href: "/developers" },
      { label: "Staff console", href: "/staff" },
      { label: "Sign in", href: "/login" },
    ],
  },
  {
    heading: "About",
    links: [
      { label: "About Action For Disaster", href: "/about" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

/** Maps the legacy `active` label prop on <SiteHeader> to the pathname-based matching. */
export function isActive(item, pathname) {
  return item.match(pathname || "/");
}
