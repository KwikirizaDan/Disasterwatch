"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, Settings, SlidersHorizontal } from "lucide-react";
import Logo from "@/components/layout/Logo";
import UserMenu from "@/components/layout/UserMenu";
import { useAuth } from "@/features/auth/AuthContext";

/**
 * Header links. Items without `roles` are public. Items with `roles` show only to a signed-in
 * user with one of those roles. This only hides links: the pages and the API still enforce access.
 */
const section = (href) => (p) => p === href || p.startsWith(`${href}/`);
const NAV = [
  { label: "Dashboard", href: "/", match: (p) => p === "/" },
  { label: "Disputed Items", href: "/disputed-items", match: section("/disputed-items") },
  { label: "Action Plan", href: "/action-plan", match: section("/action-plan") },
  { label: "Documents", href: "/documents", match: section("/documents") },
  { label: "Research", href: "/research", match: section("/research") },
  { label: "About Us", href: "/about", match: section("/about") },
  { label: "Report", href: "/reporter", roles: ["reporter"], match: (p) => p.startsWith("/reporter") },
  { label: "Admin", href: "/admin", roles: ["admin"], match: (p) => p.startsWith("/admin") },
];

/** Floating control surface: the surface-float utility in app/globals.css. */
const FLOAT = "surface-float";

const PILL = "flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors";
const PILL_ON = "bg-inverse text-inverse-foreground";
const PILL_OFF = "text-foreground hover:bg-muted";

/** Separate floating utility link, matching the reference header. */
function HeaderIcon({ label, href, children }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${FLOAT}`}
    >
      {children}
    </Link>
  );
}

/**
 * Global project header, modeled on the public home dashboard: brand and navigation on the left,
 * separate search, utility and account controls on the right. Every page shows it, directly or
 * through SiteHeader. `framed` drops its own padding when SiteHeader frames it; `compact` folds the
 * logo tagline for the docked state. Links and the account menu change with sign-in state and role.
 */
export default function GlobalHeader({ framed = false, compact = false }) {
  const pathname = usePathname() || "/";
  const { user, isAuthenticated } = useAuth() ?? {};
  const role = isAuthenticated ? user?.role : null;

  const links = NAV.filter((item) => !item.roles || (role && item.roles.includes(role)));

  return (
    <header className={`relative z-[500] flex flex-wrap items-center justify-between gap-3 ${framed ? "" : "px-2 pt-2 sm:px-4 md:px-0 md:pt-0"}`}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3 md:gap-4 lg:flex-nowrap">
        <div className="shrink-0 rounded-xl [text-shadow:0_0_4px_var(--glass-solid),0_0_10px_var(--glass-solid),0_0_16px_var(--glass-solid)]">
          <Logo compact={compact} />
        </div>
        <nav aria-label="Primary" className={`flex min-w-0 max-w-full items-center gap-1 rounded-full p-1 ${FLOAT}`}>
          <ul className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
            {links.map((item) => {
              const active = item.match(pathname);
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined} className={`${PILL} ${active ? PILL_ON : PILL_OFF}`}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="ml-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2">
        <form role="search" className={`hidden h-11 w-60 items-center gap-2 rounded-full px-3 ${FLOAT} 2xl:flex`}>
          <Search className="h-4 w-4 shrink-0 text-foreground" aria-hidden />
          <label className="flex min-w-0 flex-1 items-center">
            <span className="sr-only">Search places and disasters</span>
            <input
              type="search"
              placeholder="Search..."
              className="h-9 w-full min-w-0 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>
          <button type="button" aria-label="Filter search" className="flex size-8 items-center justify-center rounded-full text-foreground hover:bg-muted">
            <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden />
          </button>
        </form>

        <HeaderIcon label="Notifications" href="/alerts">
          <Bell className="h-[18px] w-[18px]" aria-hidden />
        </HeaderIcon>
        <HeaderIcon label="Settings" href="/settings">
          <Settings className="h-[18px] w-[18px]" aria-hidden />
        </HeaderIcon>

        <UserMenu />
      </div>
    </header>
  );
}
