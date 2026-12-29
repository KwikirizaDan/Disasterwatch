"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, Mail } from "lucide-react";

export const FIELD =
  "w-full rounded-[var(--radius-control)] border border-border bg-muted px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20";
export const LABEL = "text-sm font-medium text-foreground";

/**
 * Frame for /login and /register: ringed background and a centered card. Uses theme tokens only,
 * so it follows any change to the palette in app/globals.css. The shared site header sits above it.
 */
export default function AuthScreen({ title, subtitle, children, footer }) {
  return (
    <div className="relative flex min-h-[calc(100dvh-6rem)] w-full flex-col items-center justify-center overflow-hidden bg-muted p-6">
      <div className="pointer-events-none absolute inset-0 text-primary" aria-hidden>
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <circle cx="720" cy="450" r="460" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" />
          <circle cx="720" cy="450" r="340" fill="none" stroke="currentColor" strokeOpacity="0.26" strokeWidth="1.5" />
          <circle cx="720" cy="450" r="220" fill="none" stroke="var(--sev-watch)" strokeOpacity="0.4" strokeWidth="1.5" />
        </svg>
      </div>
      <main id="main" className="relative z-10 flex w-full max-w-md flex-col items-center">
        <section className="flex w-full flex-col gap-6 rounded-[var(--radius-panel)] border border-border bg-card p-8 text-card-foreground shadow-pop">
          <header className="flex flex-col gap-1 text-center">
            <h1 className="font-display text-xl font-semibold">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </header>
          {children}
          {footer && <p className="text-center text-xs text-muted-foreground">{footer}</p>}
        </section>
      </main>
    </div>
  );
}

/** Password input with a show/hide toggle. */
export function PasswordField({ id, value, onChange, placeholder, autoComplete, minLength }) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="relative flex items-center">
      <input
        id={id}
        type={shown ? "text" : "password"}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD} pr-10`}
      />
      <button
        type="button"
        aria-label={shown ? "Hide password" : "Show password"}
        onClick={() => setShown((s) => !s)}
        className="absolute right-2.5 rounded-sm p-1 text-muted-foreground hover:text-foreground"
      >
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </button>
    </div>
  );
}

/** The form's error, read out by screen readers as soon as it appears. */
export function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-sm border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}

/** Where to go after signing in: the `next` page if it is on this site, else `fallback`. */
export function nextPath(fallback) {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") ? next : fallback;
}

/** Primary button. With `email`, it shows the envelope to mark it as the email sign-in action. */
export function SubmitButton({ busy, email = false, children }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors duration-200 ease-in hover:bg-primary/90 disabled:opacity-70"
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
      ) : (
        email && <Mail className="h-4 w-4" aria-hidden />
      )}
      {children}
    </button>
  );
}
