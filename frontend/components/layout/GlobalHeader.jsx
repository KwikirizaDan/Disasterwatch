"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, MoveUpRight } from "lucide-react";
import CommandMenu from "@/components/layout/CommandMenu";
import Logo from "@/components/layout/Logo";
import SituationRail, { situationTitle } from "@/components/layout/SituationRail";
import UserMenu from "@/components/layout/UserMenu";
import { useAuth } from "@/features/auth/AuthContext";
import { CURRENT_SITUATION } from "@/features/alerts/situation";
import { SEVERITY } from "@/lib/vocab";

/**
 * Header links. The home page (/) is reached from the logo, so no tab is active there.
 * Items without `roles` are public. Items with `roles` show only to a signed-in
 * user with one of those roles. This only hides links: the pages and the API still enforce access.
 */
const section = (href) => (p) => p === href || p.startsWith(`${href}/`);
const NAV = [
  { label: "Dashboard", href: "/dashboard", signedIn: true, match: section("/dashboard") },
  { label: "Disputed Items", href: "/disputed-items", match: section("/disputed-items") },
  { label: "Action Plan", href: "/action-plan", match: section("/action-plan") },
  { label: "Documents", href: "/documents", match: section("/documents") },
  { label: "Research", href: "/research", match: section("/research") },
  { label: "About Us", href: "/about", match: section("/about") },
  { label: "My reports", href: "/reporter", roles: ["reporter"], match: section("/reporter") },
  { label: "Admin", href: "/admin", roles: ["admin", "moderator"], match: section("/admin") },
];

/** Sign-in and sign-up pages: the form is the only account control there. */
const AUTH_PAGES = ["/login", "/register"];

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/**
 * A nav tab that fills like rising water: the current page's tab floods with the primary colour
 * when the page opens, and hovering another tab raises a shallow tide. The wave crest is an SVG
 * that drifts sideways; reduced motion settles everything instantly (globals.css).
 */
function TideTab({ href, label, active }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`afd-tide group relative isolate block overflow-hidden whitespace-nowrap rounded-sm px-4 py-2 text-sm font-semibold ${FOCUS} ${
        active ? "afd-tide-on text-primary-foreground" : "text-foreground"
      }`}
    >
      <span aria-hidden className={`afd-tide-water absolute inset-0 -z-10 ${active ? "bg-primary text-primary" : "bg-primary/15 text-primary/15"}`}>
        <svg className="afd-tide-crest absolute bottom-full left-0 h-1.5 w-[200%]" viewBox="0 0 80 6" preserveAspectRatio="none">
          <path d="M0 6V3C5 0 10 0 15 3S25 6 30 3 35 0 40 3 45 6 50 3 55 0 60 3 65 6 70 3 75 0 80 3V6Z" fill="currentColor" />
        </svg>
      </span>
      {label}
    </Link>
  );
}

/** Round utility link with an optional status dot. */
function HeaderIcon({ label, href, dot, children }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={`surface-float relative flex size-11 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-muted ${FOCUS}`}
    >
      {children}
      {dot && <span className="absolute right-2 top-2 size-2.5 rounded-full ring-2 ring-[var(--float)]" style={{ backgroundColor: dot }} aria-hidden />}
    </Link>
  );
}

/**
 * The one site header. A situation rail on top states the current risk for the area; below it,
 * the mark, the tide-fill navigation, a direct "Report" action, alerts and the account menu.
 * `framed` drops its own padding when SiteHeader frames it; `compact` (header docked on scroll)
 * folds the rail away and shrinks the mark, and the bell keeps the severity dot.
 */
export default function GlobalHeader({ framed = false, compact = false }) {
  const pathname = usePathname() || "/";
  const { user, isAuthenticated } = useAuth() ?? {};
  const role = isAuthenticated ? user?.role : null;
  const onAuthPage = AUTH_PAGES.includes(pathname);
  // Items that need an account appear only when signed in: never on the sign-in pages.
  const links = NAV.filter(
    (item) => (!item.signedIn || role) && (!item.roles || (role && item.roles.includes(role))),
  );
  const severityColor = (SEVERITY[CURRENT_SITUATION.severity] ?? SEVERITY.watch).color;

  return (
    <header className={`relative z-[500] flex flex-col ${framed ? "" : "px-2 pt-2 sm:px-4 md:px-0 md:pt-0"}`}>
      {/* Situation rail: folds away when the header docks. */}
      <div
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-in motion-reduce:transition-none ${
          compact ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
        }`}
        inert={compact}
      >
        <div className="min-h-0 overflow-hidden p-px">
          <SituationRail />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Logo compact={compact} />
          <nav aria-label="Primary" className="surface-float flex min-w-0 max-w-full items-center rounded-sm p-1">
            <ul className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
              {links.map((item) => (
                <li key={item.href}>
                  <TideTab href={item.href} label={item.label} active={item.match(pathname)} />
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <CommandMenu />

          {/* The core civic action, always one click away. Orange is reserved for this action cue (BRAND.md). */}
          <Link
            href="/report"
            aria-label="Report an incident"
            className={`surface-float group flex h-11 items-center gap-2 rounded-sm pl-2 pr-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted ${FOCUS}`}
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <MoveUpRight
                className="h-4 w-4 text-sev-warning transition-transform duration-200 ease-in group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
                strokeWidth={2.5}
                aria-hidden
              />
            </span>
            Report
          </Link>

          <HeaderIcon label={`Alerts. ${situationTitle()} is active.`} href="/alerts" dot={severityColor}>
            <Bell className="h-[18px] w-[18px]" aria-hidden />
          </HeaderIcon>

          {!onAuthPage && <UserMenu />}
        </div>
      </div>
    </header>
  );
}
