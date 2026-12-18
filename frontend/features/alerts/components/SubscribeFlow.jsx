"use client";

import { useState } from "react";
import Link from "next/link";
import { LocateFixed, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthContext";
import { apiFetch } from "@/lib/api";
import { HAZARDS, SEVERITY, SEVERITY_ORDER } from "@/lib/vocab";

const CONSENT_VERSION = "draft-0.1";
const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "lg", label: "Luganda" },
  { id: "sw", label: "Swahili" },
];
const CHANNELS = [
  { id: "sms", label: "SMS" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "push", label: "Web push" },
];
const field = "w-full rounded-[var(--radius-control)] border bg-card px-3 py-2.5 text-base";

function Check({ checked, onChange, children }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border bg-card px-3">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-5 accent-[var(--water)]" />
      <span className="text-sm">{children}</span>
    </label>
  );
}

/**
 * Subscribe to alerts (UI_SPEC.md §6). No account is needed to read this page.
 * Phone OTP is not wired to the new SuperTokens backend yet; saving a subscription asks the
 * person to sign in first. Consent text is versioned and sent with the subscription.
 */
export default function SubscribeFlow() {
  const auth = useAuth();
  const signedIn = !!auth?.isAuthenticated;
  const [phone, setPhone] = useState("");
  const [places, setPlaces] = useState([]);
  const [placeInput, setPlaceInput] = useState("");
  const [hazards, setHazards] = useState(["flood", "landslide", "storm"]);
  const [minSeverity, setMinSeverity] = useState("warning");
  const [lang, setLang] = useState("en");
  const [channels, setChannels] = useState(["sms"]);
  const [quiet, setQuiet] = useState({ from: "22:00", to: "06:00" });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState({ status: "idle" });

  const toggle = (list, setList, id) => setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const addPlace = (name) => {
    const n = name.trim();
    if (n && !places.includes(n)) setPlaces([...places, n]);
    setPlaceInput("");
  };
  const locate = () => {
    navigator.geolocation?.getCurrentPosition(
      (p) => addPlace(`Near ${p.coords.latitude.toFixed(2)}, ${p.coords.longitude.toFixed(2)}`),
      () => setState({ status: "error", message: "Could not get your location. Type a place instead." }),
      { enableHighAccuracy: false, timeout: 10_000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!places.length) return setState({ status: "error", message: "Add at least one place." });
    if (!channels.length) return setState({ status: "error", message: "Choose at least one channel." });
    if (!consent) return setState({ status: "error", message: "Tick the consent box to subscribe." });
    if (!signedIn) return setState({ status: "signin" });
    setState({ status: "saving" });
    const res = await apiFetch("/v1/subscriptions", {
      method: "POST",
      body: { places, hazards, min_severity: minSeverity, language: lang, channels, quiet_hours: quiet, consent_version: CONSENT_VERSION },
    });
    setState(res.ok ? { status: "saved" } : { status: "error", message: `Subscription not saved. ${res.error}` });
  };

  if (state.status === "saved") {
    return (
      <div role="status" className="glass glass-strong p-6">
        <p className="font-display text-xl font-semibold">You are subscribed.</p>
        <p className="mt-2">
          Change places or preferences, or delete your data, on <Link href="/my" className="text-water underline">My places</Link>.
        </p>
      </div>
    );
  }

  const severityLabel = SEVERITY[minSeverity].label.toLowerCase();
  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[3fr_2fr]" noValidate>
      <div className="flex flex-col gap-8">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-lg font-semibold">1. Your phone number</legend>
          <label htmlFor="sub-phone" className="text-sm font-medium">
            Phone number
          </label>
          <input id="sub-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} aria-describedby="sub-phone-help" />
          <p id="sub-phone-help" className="text-sm text-muted-foreground">
            We send alerts to this number. Phone verification by one-time code is being connected; until then, saving asks you to{" "}
            <Link href="/login" className="text-water underline">sign in</Link>.
          </p>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-lg font-semibold">2. Your places</legend>
          <p className="text-sm text-muted-foreground">We use approximate areas such as a district or parish. This protects your privacy.</p>
          <div className="flex gap-2">
            <label htmlFor="sub-place" className="sr-only">
              District, parish or town
            </label>
            <input
              id="sub-place"
              value={placeInput}
              onChange={(e) => setPlaceInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addPlace(placeInput);
                }
              }}
              placeholder="District, parish or town"
              className={field}
            />
            <Button type="button" variant="outline" size="lg" className="min-h-11" onClick={() => addPlace(placeInput)}>
              Add
            </Button>
          </div>
          <Button type="button" variant="outline" size="lg" className="min-h-11 self-start" onClick={locate}>
            <LocateFixed aria-hidden />
            Use my location
          </Button>
          {places.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Chosen places">
              {places.map((p) => (
                <li key={p} className="flex items-center gap-1 rounded-full border bg-card py-1 pl-3 pr-1 text-sm">
                  {p}
                  <button type="button" aria-label={`Remove ${p}`} onClick={() => setPlaces(places.filter((x) => x !== p))} className="flex size-8 items-center justify-center rounded-full hover:bg-muted">
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-lg font-semibold">3. What to send</legend>
          <p className="text-sm font-medium">Hazards</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {HAZARDS.map((h) => (
              <Check key={h.id} checked={hazards.includes(h.id)} onChange={() => toggle(hazards, setHazards, h.id)}>
                {h.label}
              </Check>
            ))}
          </div>
          <p className="text-sm font-medium">Minimum severity</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Minimum severity">
            {SEVERITY_ORDER.map((s) => (
              <label key={s} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border bg-card px-3 text-sm">
                <input type="radio" name="min-severity" checked={minSeverity === s} onChange={() => setMinSeverity(s)} className="size-5 accent-[var(--water)]" />
                {SEVERITY[s].label}
              </label>
            ))}
          </div>
          <label htmlFor="sub-lang" className="text-sm font-medium">
            Language
          </label>
          <select id="sub-lang" value={lang} onChange={(e) => setLang(e.target.value)} className={`${field} min-h-11`}>
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
          <p className="text-sm font-medium">Channels</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CHANNELS.map((c) => (
              <Check key={c.id} checked={channels.includes(c.id)} onChange={() => toggle(channels, setChannels, c.id)}>
                {c.label}
              </Check>
            ))}
          </div>
          <p className="text-sm font-medium">Quiet hours (critical alerts still come through)</p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm">
              From
              <input type="time" value={quiet.from} onChange={(e) => setQuiet({ ...quiet, from: e.target.value })} className={`${field} w-auto`} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              to
              <input type="time" value={quiet.to} onChange={(e) => setQuiet({ ...quiet, to: e.target.value })} className={`${field} w-auto`} />
            </label>
          </div>
        </fieldset>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <section aria-labelledby="example-alert" className="glass glass-strong flex flex-col gap-2 p-4">
          <h2 id="example-alert" className="text-lg font-semibold">
            Example alert
          </h2>
          <p className="rounded-[var(--radius-control)] bg-ink p-3 font-mono text-sm text-white">
            AFD {SEVERITY[minSeverity].label.toUpperCase()}: Flood risk in {places[0] || "your area"} from 14:00. Move to higher ground if water rises. Reply STOP to end.
          </p>
          <p className="text-xs text-muted-foreground">
            {lang === "en"
              ? `You get alerts at ${severityLabel} level and above.`
              : `${LANGUAGES.find((l) => l.id === lang).label} alert text is being translated and reviewed. Until then this example is shown in English.`}
          </p>
        </section>

        <section aria-labelledby="consent-title" className="flex flex-col gap-3 rounded-[var(--radius-panel)] border bg-card p-4">
          <h2 id="consent-title" className="text-lg font-semibold">
            4. Consent
          </h2>
          <p className="text-sm text-muted-foreground">
            We store your phone number encrypted and your places as approximate areas, only to send the alerts you choose. You can change or delete your data at any time on My places. Consent version {CONSENT_VERSION}.
          </p>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 accent-[var(--water)]" />I agree to receive alerts as described above.
          </label>
          {state.status === "error" && (
            <p role="alert" className="text-sm text-destructive">
              {state.message}
            </p>
          )}
          {state.status === "signin" && (
            <p role="alert" className="text-sm">
              Sign in to save your subscription.{" "}
              <Link href="/login" className="font-medium text-water underline">
                Sign in
              </Link>
            </p>
          )}
          <Button type="submit" size="lg" className="min-h-11" disabled={state.status === "saving"}>
            {state.status === "saving" && <Loader2 className="animate-spin" aria-hidden />}
            Subscribe to alerts
          </Button>
        </section>
      </div>
    </form>
  );
}
