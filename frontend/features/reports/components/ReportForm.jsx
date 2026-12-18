"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CloudOff, ImageOff, LocateFixed, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch, newIdempotencyKey } from "@/lib/api";
import { HAZARDS } from "@/lib/vocab";
import { enqueue, flush } from "../lib/offlineQueue";

const sendReport = (entry) =>
  apiFetch("/v1/reports", { method: "POST", body: entry.body, headers: { "Idempotency-Key": entry.key } });

const field = "w-full rounded-[var(--radius-control)] border bg-card px-3 py-2.5 text-base";

/**
 * Report an incident (UI_SPEC.md §5): one progressive page, no login required.
 * Sends `POST /v1/reports` (SPECS.md §5). When offline the report is queued and sent later.
 * Never shows other people's reports.
 */
export default function ReportForm({ disasterSlug }) {
  const [hazard, setHazard] = useState("");
  const [text, setText] = useState("");
  const [placeText, setPlaceText] = useState("");
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState({ status: "idle" });

  // Retry queued reports when the connection comes back.
  useEffect(() => {
    const retry = async () => {
      const done = await flush(sendReport);
      const sent = done.find((d) => d.result.ok);
      if (sent) setState({ status: "sent", code: sent.result.data?.tracking_code });
    };
    window.addEventListener("online", retry);
    if (navigator.onLine) retry();
    return () => window.removeEventListener("online", retry);
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setLocError("Location is not available on this device. Type a place instead.");
      return;
    }
    setLocating(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Coarse location by default (SPECS.md §2 data protection): about 100 m.
        setCoords({ lng: +pos.coords.longitude.toFixed(3), lat: +pos.coords.latitude.toFixed(3) });
        setLocating(false);
      },
      () => {
        setLocError("Could not get your location. Type a place or nearby landmark instead.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!hazard) {
      setState({ status: "error", message: "Choose what happened." });
      return;
    }
    if (!coords && !placeText.trim()) {
      setState({ status: "error", message: "Add a place or use your location." });
      return;
    }
    const entry = {
      key: newIdempotencyKey(),
      body: {
        hazard,
        text: text.trim(),
        location: coords,
        location_text: placeText.trim() || null,
        lang: "en",
        contact_phone: phone.trim() || null,
        media_ids: [],
        ...(disasterSlug ? { disaster_slug: disasterSlug } : {}),
      },
    };
    setState({ status: "sending" });
    const result = await sendReport(entry);
    if (result.ok) setState({ status: "sent", code: result.data?.tracking_code });
    else if (result.offline) {
      enqueue(entry);
      setState({ status: "queued" });
    } else setState({ status: "error", message: `Report not sent. ${result.error} Check the details and try again.` });
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="glass glass-strong flex flex-col gap-3 p-6">
        <CheckCircle2 className="h-6 w-6 text-ok" aria-hidden />
        <p className="font-display text-xl font-semibold">Report sent.</p>
        {state.code ? (
          <>
            <p>
              Your tracking code is <strong className="tabular">{state.code}</strong>. A reviewer will check it.
            </p>
            <Link href={`/report/${state.code}`} className="font-medium text-water underline">
              Check report status
            </Link>
          </>
        ) : (
          <p>A reviewer will check it.</p>
        )}
        <p className="text-sm text-muted-foreground">
          What happens next: a reviewer compares your report with other reports and official sources. If it matches an incident, it is added to the map.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      {state.status === "queued" && (
        <p role="status" className="flex items-center gap-2 rounded-[var(--radius-control)] border bg-card px-3 py-2 text-sm">
          <CloudOff className="h-4 w-4" aria-hidden />
          Saved, will send when online.
        </p>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-lg font-semibold">1. What happened</legend>
        <div className="flex flex-wrap gap-2">
          {HAZARDS.map(({ id, label, icon: Icon }) => (
            <label key={id} className="cursor-pointer">
              <input type="radio" name="hazard" value={id} checked={hazard === id} onChange={() => setHazard(id)} className="peer sr-only" />
              <span className="flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-water dark:peer-checked:bg-mist dark:peer-checked:text-foreground">
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {label}
              </span>
            </label>
          ))}
        </div>
        <label htmlFor="report-text" className="text-sm font-medium">
          Describe it in a few words (optional)
        </label>
        <textarea id="report-text" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} className={field} />
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-lg font-semibold">2. Where</legend>
        <p className="text-sm text-muted-foreground">Approximate location is fine.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" size="lg" className="min-h-11" onClick={locate} disabled={locating}>
            {locating ? <Loader2 className="animate-spin" aria-hidden /> : <LocateFixed aria-hidden />}
            Use my location
          </Button>
          {coords && (
            <span className="text-sm" role="status">
              Location added (about {coords.lat}, {coords.lng}).{" "}
              <button type="button" className="underline" onClick={() => setCoords(null)}>
                Remove
              </button>
            </span>
          )}
        </div>
        {locError && <p className="text-sm text-destructive">{locError}</p>}
        <label htmlFor="report-place" className="text-sm font-medium">
          Or type a place, village or landmark
        </label>
        <input id="report-place" type="text" autoComplete="off" value={placeText} onChange={(e) => setPlaceText(e.target.value)} className={field} />
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-semibold">3. Photos (optional)</legend>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ImageOff className="h-4 w-4" aria-hidden />
          Photo upload is not available yet. You can send your report without photos.
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-semibold">4. Contact (optional)</legend>
        <label htmlFor="report-phone" className="text-sm font-medium">
          Phone number for follow-up
        </label>
        <input id="report-phone" type="tel" autoComplete="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} aria-describedby="report-phone-help" />
        <p id="report-phone-help" className="text-sm text-muted-foreground">
          A reviewer may call or text to confirm details. Your number is stored encrypted, never shown publicly, and never shared.
        </p>
      </fieldset>

      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}

      <Button type="submit" size="lg" className="min-h-11 self-start px-6" disabled={state.status === "sending"}>
        {state.status === "sending" && <Loader2 className="animate-spin" aria-hidden />}
        Send report
      </Button>
    </form>
  );
}
