"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Settings, UserPlus, UserRound } from "lucide-react";
import { homeFor, useAuth } from "@/features/auth/AuthContext";
import { ThemeSegmented } from "./ThemeSwitcher";

/** Floating control surface: the surface-float utility in app/globals.css. */
const FLOAT = "surface-float";
const ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

/** Up to two initials from a name or email. */
function initials(text) {
  const words = text.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}

/**
 * Account button and menu for the global header.
 * Guest: a "Sign in" pill whose panel offers sign in or create account.
 * Signed in: initials, name and role; the menu links to the user's dashboard, profile and settings,
 * and signs out. Closes on outside click, Escape (focus returns to the button) and navigation.
 * Opens with an ease-in fade and scale; no animation with reduced motion.
 */
export default function UserMenu() {
  const { user, isAuthenticated, logout } = useAuth() ?? {};
  const pathname = usePathname();
  // The path the menu was opened on: navigating elsewhere closes it without an extra render.
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const setOpen = (next) => setOpenOn((cur) => ((typeof next === "function" ? next(cur === pathname) : next) ? pathname : null));
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const panelId = useId();

  const name = user?.name || user?.email || "Account";
  const role = isAuthenticated ? user?.role : null;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpenOn(null);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    // Move focus into the panel so keyboard users land on the first action.
    panelRef.current?.querySelector("a, button")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const signOut = async () => {
    setOpen(false);
    await logout?.({ redirectTo: "/" });
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={isAuthenticated ? `Account menu for ${name}` : "Sign in or create an account"}
        onClick={() => setOpen((o) => !o)}
        className={`group flex h-11 items-center gap-2 rounded-sm py-1 pl-1 pr-1 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:pr-3 ${FLOAT} ${open ? "bg-muted" : ""}`}
      >
        <span
          className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
            "bg-primary text-primary-foreground"
          }`}
          aria-hidden
        >
          {isAuthenticated ? initials(name) : <UserRound className="h-4 w-4" />}
        </span>
        <span className="hidden min-w-0 leading-tight sm:block lg:hidden xl:block">
          {isAuthenticated ? (
            <>
              <span className="block max-w-32 truncate text-sm font-semibold text-foreground">{name}</span>
              <span className="block text-xs capitalize text-muted-foreground">{role || "Signed in"}</span>
            </>
          ) : (
            <span className="block text-sm font-semibold text-foreground">Sign in</span>
          )}
        </span>
        <ChevronDown
          className={`hidden h-4 w-4 text-foreground transition-transform duration-200 ease-in motion-reduce:transition-none sm:block ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-label={isAuthenticated ? "Account" : "Sign in"}
        inert={!open}
        className={`absolute right-0 top-[calc(100%+0.5rem)] z-[1000] w-72 origin-top-right rounded-2xl p-2 transition-[opacity,transform,visibility] duration-200 ease-in motion-reduce:transition-none ${FLOAT} ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {isAuthenticated ? (
          <>
            <div className="flex items-center gap-3 rounded-xl bg-muted/60 p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground" aria-hidden>
                {initials(name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{name}</p>
                {user?.email && user.email !== name && <p className="truncate text-xs text-muted-foreground">{user.email}</p>}
                {role && (
                  <span className="mt-1 inline-block rounded-sm bg-secondary px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-secondary-foreground">
                    {role}
                  </span>
                )}
              </div>
            </div>
            <ul className="mt-2 flex flex-col">
              <li>
                <Link href={homeFor(user)} className={ITEM}>
                  <LayoutDashboard className="h-4 w-4 text-muted-foreground" aria-hidden />
                  My dashboard
                </Link>
              </li>
              <li>
                <Link href="/profile" className={ITEM}>
                  <UserRound className="h-4 w-4 text-muted-foreground" aria-hidden />
                  Profile
                </Link>
              </li>
              <li>
                <Link href="/settings" className={ITEM}>
                  <Settings className="h-4 w-4 text-muted-foreground" aria-hidden />
                  Settings
                </Link>
              </li>
              <li className="mt-1 border-t pt-1">
                <button type="button" onClick={signOut} className={ITEM}>
                  <LogOut className="h-4 w-4" aria-hidden />
                  Sign out
                </button>
              </li>
            </ul>
            <div className="mt-2 border-t px-1 pt-2">
              <p className="mb-1.5 px-2 text-xs font-medium text-muted-foreground">Theme</p>
              <ThemeSegmented />
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-2 p-2">
            <p className="text-sm font-semibold">Welcome to Action For Disaster</p>
            <p className="text-xs text-muted-foreground">
              Sign in to save places, follow alerts and reach your team&apos;s views. Public maps need no account.
            </p>
            <Link
              href="/login"
              className="mt-1 flex min-h-11 items-center justify-center gap-2 rounded-sm bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring "
            >
              <LogIn className="h-4 w-4" aria-hidden />
              Sign in with email
            </Link>
            <Link
              href="/register"
              className="flex min-h-11 items-center justify-center gap-2 rounded-sm border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <UserPlus className="h-4 w-4" aria-hidden />
              Sign up with email
            </Link>
            <div className="mt-1 border-t pt-2">
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">Theme</p>
              <ThemeSegmented />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
