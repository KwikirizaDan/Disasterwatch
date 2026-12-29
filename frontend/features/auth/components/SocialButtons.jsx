"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/features/auth/AuthContext";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" />
    </svg>
  );
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" />
      <path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" />
      <path fill="#00A4EF" d="M2 12.5h9.5V22H2z" />
      <path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

/** Provider ids match the SuperTokens third-party ids the API enables. */
export const PROVIDERS = [
  { id: "google", label: "Google", hint: "Gmail and Google accounts", Mark: GoogleMark },
  { id: "active-directory", label: "Microsoft", hint: "Outlook, Hotmail and work accounts", Mark: MicrosoftMark },
  { id: "github", label: "GitHub", hint: "GitHub accounts", Mark: GitHubMark },
];

/**
 * "Continue with …" buttons for email providers, shown under the email form.
 * The API says which providers have keys. In development, the others stay visible but
 * switched off, so the layout can be checked; in production they are hidden.
 */
export default function SocialButtons({ verb = "Continue", next, onError }) {
  const { socialSignIn } = useAuth();
  const [enabled, setEnabled] = useState(null); // null while loading
  const [pending, setPending] = useState("");

  useEffect(() => {
    let live = true;
    apiFetch("/v1/auth/providers").then((res) => {
      if (live) setEnabled(res.ok ? res.data.social ?? [] : []);
    });
    return () => {
      live = false;
    };
  }, []);

  const showAll = process.env.NODE_ENV !== "production";
  const list = PROVIDERS.filter((p) => showAll || enabled?.includes(p.id));
  if (enabled !== null && list.length === 0) return null;
  const missing = enabled === null ? [] : list.filter((p) => !enabled.includes(p.id));

  const start = async (provider) => {
    if (pending) return;
    onError?.("");
    setPending(provider.id);
    const result = await socialSignIn(provider.id, next);
    // On success the browser is already leaving for the provider.
    if (!result.success) {
      setPending("");
      onError?.(result.message);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-xs text-muted-foreground" role="separator" aria-label="or">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <ul className="flex flex-col gap-2" aria-busy={enabled === null || Boolean(pending)}>
        {list.map((provider) => {
          const off = enabled === null || !enabled.includes(provider.id);
          const busy = pending === provider.id;
          return (
            <li key={provider.id}>
              <button
                type="button"
                onClick={() => start(provider)}
                disabled={off || Boolean(pending)}
                title={off && enabled !== null ? `${provider.label} sign-in is not set up yet` : provider.hint}
                className="inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-sm border border-border bg-card px-4 text-sm font-semibold text-foreground shadow-xs transition-colors duration-200 ease-in hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-55"
              >
                {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <provider.Mark />}
                {verb} with {provider.label}
              </button>
            </li>
          );
        })}
      </ul>
      {missing.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {missing.map((p) => p.label).join(", ").replace(/, ([^,]*)$/, " and $1")} sign-in{" "}
          {missing.length === 1 ? "turns on once its keys are" : "turn on once their keys are"} added to the API settings.
        </p>
      )}
    </div>
  );
}
