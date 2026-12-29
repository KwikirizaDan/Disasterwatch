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

/**
 * Footer link columns (AFD-reference-images/footer.jpg): two on the left of the sign-up card and
 * one on the right. Only routes that exist are listed.
 */
export const FOOTER_NAV = {
  left: [
    {
      heading: "Explore",
      links: [
        { label: "Live risk map", href: "/" },
        { label: "Active alerts", href: "/alerts" },
        { label: "Map styles", href: "/maps" },
        { label: "Report an incident", href: "/report" },
      ],
    },
    {
      heading: "Learn",
      links: [
        { label: "About us", href: "/about" },
        { label: "Research", href: "/research" },
        { label: "Documents", href: "/documents" },
        { label: "Action plan", href: "/action-plan" },
        { label: "Disputed items", href: "/disputed-items" },
      ],
    },
  ],
  right: {
    heading: "Your account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create an account", href: "/register" },
      { label: "Staff dashboard", href: "/dashboard" },
      { label: "Profile", href: "/profile" },
    ],
  },
};

/** Maps the legacy `active` label prop on <SiteHeader> to the pathname-based matching. */
export function isActive(item, pathname) {
  return item.match(pathname || "/");
}
