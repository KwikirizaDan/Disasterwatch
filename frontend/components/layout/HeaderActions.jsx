"use client";

import Link from "next/link";
import { Bell, BellRing, CalendarPlus, LogIn, Settings, SlidersHorizontal, UserRound } from "lucide-react";
import { Button } from "../ui/button";
import { useAuth } from "@/features/auth/AuthContext";

/** `compact` hides the label until 2xl so the header fits next to the full nav. */
export function AddToCalendarButton({ className = "", compact = false }) {
  return (
    <Button
      variant="outline"
      size="sm"
      aria-label="Add to Calendar"
      title="Add to Calendar"
      className={`text-xs uppercase ${className}`}
    >
      <CalendarPlus />
      <span className={compact ? "max-xl:inline xl:max-2xl:sr-only" : ""}>Add to Calendar</span>
    </Button>
  );
}

export function StayInformedButton({ className = "" }) {
  return (
    <Button size="sm" className={`text-xs uppercase ${className}`}>
      Stay Informed
    </Button>
  );
}

export function LoginButton({ className = "" }) {
  return (
    <Button asChild variant="ghost" size="sm" className={`text-xs uppercase ${className}`}>
      <Link href="/login">Log in</Link>
    </Button>
  );
}

/** Top bar "Subscribe" action (UI_SPEC.md §3). Opens the alerts subscription flow. */
export function SubscribeButton({ className = "", onClick }) {
  return (
    <Button asChild size="lg" className={`min-h-11 rounded-[var(--radius-control)] ${className}`}>
      <Link href="/alerts" onClick={onClick}>
        <BellRing aria-hidden />
        Subscribe
      </Link>
    </Button>
  );
}

/**
 * Icon shortcuts from the reference top bar: filter (map layers and styles), notifications
 * (alerts) and settings (my places and preferences). Each has a visible tooltip and a label.
 */
const ICON_LINKS = [
  { href: "/maps", label: "Map layers and styles", icon: SlidersHorizontal },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/my", label: "My places and settings", icon: Settings },
];

export function HeaderIconLinks({ className = "" }) {
  return (
    <ul className={`items-center gap-1 ${className}`}>
      {ICON_LINKS.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-label={label}
            title={label}
            className="flex size-11 items-center justify-center rounded-full border bg-card text-foreground hover:bg-muted"
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Account chip (UI_SPEC.md §3 "account"). Signed out: optional "Sign in" entry to /login;
 * no public page requires it. Signed in: name chip linking to the existing /dashboard page.
 * Reads auth state only; the auth wiring stays in features/auth/.
 */
export function AccountLink({ className = "", onClick }) {
  const auth = useAuth();
  const user = auth?.isAuthenticated ? auth.user : null;
  const name = user ? user.name || user.email || "Account" : null;
  return (
    <Link
      href={user ? "/dashboard" : "/login"}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border bg-card py-1 pl-1 pr-4 text-sm font-medium hover:bg-muted ${className}`}
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-ink text-white dark:bg-mist dark:text-foreground" aria-hidden>
        {user ? <UserRound className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
      </span>
      {user ? <span className="max-w-32 truncate">{name}</span> : "Sign in"}
    </Link>
  );
}
