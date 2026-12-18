"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Search,
  Settings,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import Logo from "@/components/layout/Logo";
import { useAuth } from "@/features/auth/AuthContext";
import { UI_REFERENCE_SCREENS } from "@/features/ui-reference/screens";

/** Primary project pages plus every reference screen as its own direct nav item. */
const NAV = [
  { label: "Dashboard", href: "/" },
  { label: "Overview", href: "/overview" },
  { label: "Maps", href: "/maps" },
  { label: "Report", href: "/reporter" },
  ...UI_REFERENCE_SCREENS.map((screen) => ({
    label: screen.title,
    href: `/ui-reference/${screen.slug}`,
    description: screen.description,
  })),
];

/** Solid surface for anything floating over the map: visible edge and shadow so it never blends in. */
const FLOAT = "bg-card border border-ink/15 shadow-[0_4px_16px_rgb(16_36_47/0.18)] dark:border-white/15";

/** Separate floating utility button, matching the reference header. */
function HeaderIcon({ label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex size-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-water dark:text-white ${FLOAT}`}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * Global project header, modeled on the public home dashboard: brand and navigation on the left,
 * separate search, utility and account controls on the right. Used on the home dashboard and the
 * UI reference pages.
 */
export default function GlobalHeader() {
  const pathname = usePathname() || "/";
  const { user, isAuthenticated } = useAuth() ?? {};
  const name = user?.name || user?.email;

  return (
    <header className="relative z-[500] flex flex-wrap items-center justify-between gap-3 px-2 pt-2 sm:px-4 md:px-0 md:pt-0">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3 md:gap-4">
        <div className="shrink-0 rounded-xl [text-shadow:0_0_4px_var(--glass-solid),0_0_10px_var(--glass-solid),0_0_16px_var(--glass-solid)]">
          <Logo />
        </div>
        <nav aria-label="Primary" className="w-full min-w-0 max-w-full sm:w-auto sm:flex-1">
          <ul className={`flex w-max max-w-full gap-1 overflow-x-auto rounded-full p-1 ${FLOAT}`}>
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={item.description}
                    aria-current={active ? "page" : undefined}
                    className={`block whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-ink text-white dark:bg-white dark:text-ink"
                        : "text-ink hover:bg-muted dark:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
        <form role="search" className={`hidden h-11 w-60 items-center gap-2 rounded-full px-3 ${FLOAT} lg:flex`}>
          <Search className="h-4 w-4 shrink-0 text-ink dark:text-white" aria-hidden />
          <label className="flex min-w-0 flex-1 items-center">
            <span className="sr-only">Search places and disasters</span>
            <input
              type="search"
              placeholder="Search..."
              className="h-9 w-full min-w-0 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground"
            />
          </label>
          <button type="button" aria-label="Filter search" className="flex size-8 items-center justify-center rounded-full text-ink hover:bg-muted dark:text-white">
            <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden />
          </button>
        </form>

        <HeaderIcon label="Notifications">
          <Bell className="h-[18px] w-[18px]" aria-hidden />
        </HeaderIcon>
        <HeaderIcon label="Settings">
          <Settings className="h-[18px] w-[18px]" aria-hidden />
        </HeaderIcon>

        {isAuthenticated ? (
          <button
            type="button"
            className={`flex h-11 items-center gap-2 rounded-full py-1 pl-1.5 pr-3 text-left hover:bg-muted ${FLOAT}`}
            aria-label={`Account: ${name}`}
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
              {(name || "?").slice(0, 1).toUpperCase()}
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block max-w-36 truncate text-sm font-semibold">{name}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">Signed in</span>
            </span>
            <ChevronDown className="h-4 w-4 text-ink dark:text-white" aria-hidden />
          </button>
        ) : (
          <Link href="/login" className={`flex h-11 items-center gap-2 rounded-full py-1 pl-1.5 pr-3 hover:bg-muted ${FLOAT}`}>
            <span className="flex size-9 items-center justify-center rounded-full bg-ink text-white">
              <UserRound className="h-4 w-4" aria-hidden />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block text-sm font-semibold">Guest</span>
              <span className="block text-[0.8125rem] text-muted-foreground">Sign in</span>
            </span>
            <ChevronDown className="h-4 w-4 text-ink dark:text-white" aria-hidden />
          </Link>
        )}
      </div>
    </header>
  );
}
