"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  CloudOff,
  ImagePlus,
  LocateFixed,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Stepper from "@/components/forms/Stepper";
import { apiFetch, newIdempotencyKey, photoSrc } from "@/lib/api";
import { clearDraft, saveDraft, savedAtText, useDraft } from "@/lib/drafts";
import { apiQuery } from "@/lib/query";
import { HAZARDS } from "@/lib/vocab";
import { enqueue, flush } from "../lib/offlineQueue";

const sendReport = (entry) =>
  apiFetch("/v1/field-reports", {
    method: "POST",
    body: entry.body,
    headers: { "Idempotency-Key": entry.key },
  });

/** Hazard chips whose category slug differs from the chip id. Earthquake has no category yet. */
const CATEGORY_SLUG = { fire: "wildfire", earthquake: null };
const MAX_PHOTOS = 5;
const MAX_PHOTO_MB = 8;
const MIN_DESCRIPTION = 10;
const DRAFT_KEY = "report:new";
const STEPS = [
  { title: "What happened" },
  { title: "Where" },
  { title: "Photos" },
  { title: "Contact" },
  { title: "Check and send" },
];

// Fields sit on white cards: a tinted fill and a visible edge keep them findable.
const field =
  "w-full rounded-[var(--radius-control)] border border-input bg-muted/60 px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground transition-colors hover:border-primary/40 focus:border-primary focus:bg-background focus:outline-none focus:ring-2 focus:ring-ring/25";
const card =
  "flex min-w-0 flex-col gap-3 rounded-sm border bg-card p-5 shadow-card sm:p-6";
const label = "text-sm font-semibold text-foreground";

function Step({ n, title, hint, children }) {
  return (
    <fieldset className={card}>
      <legend className="sr-only">{`${n}. ${title}`}</legend>
      <div className="flex items-start gap-3" aria-hidden>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {n}
        </span>
        <div>
          <p className="text-lg leading-7 font-semibold">{title}</p>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </fieldset>
  );
}

/**
 * Report an incident (UI_SPEC.md §5): one progressive page, no login required.
 * Sends `POST /v1/field-reports`. Photos upload first to `/v1/field-reports/media`, which strips
 * their location metadata. When offline the report is queued and sent later.
 * Never shows other people's reports.
 */
export default function ReportForm({ disasterSlug }) {
  const [hazard, setHazard] = useState("");
  const [text, setText] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [placeText, setPlaceText] = useState("");
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [photos, setPhotos] = useState([]); // { id, preview, status: "uploading" | "done" | "error", url?, error? }
  const [phone, setPhone] = useState("");
  const [state, setState] = useState({ status: "idle" });
  const [step, setStep] = useState(0);
  const [done, setDone] = useState([]);
  const [draftHandled, setDraftHandled] = useState(false);
  const draft = useDraft(DRAFT_KEY);
  const stepHeading = useRef(null);
  const previews = useRef(new Set());

  const districts = useQuery({
    queryKey: ["districts", "public"],
    queryFn: () => apiQuery("/v1/districts"),
    select: (d) => d.items,
  });
  const categories = useQuery({
    queryKey: ["categories", "public"],
    queryFn: () => apiQuery("/v1/categories"),
    select: (d) => d.items,
  });

  // Retry queued reports when the connection comes back.
  useEffect(() => {
    const retry = async () => {
      const done = await flush(sendReport);
      const sent = done.find((d) => d.result.ok);
      if (sent) setState({ status: "sent", id: sent.result.data?.id });
    };
    window.addEventListener("online", retry);
    if (navigator.onLine) retry();
    return () => window.removeEventListener("online", retry);
  }, []);

  // Free the in-memory previews when the page goes away.
  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setLocError(
        "Location is not available on this device. Type a place instead.",
      );
      return;
    }
    setLocating(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Coarse location by default (SPECS.md §2 data protection): about 100 m.
        setCoords({
          lng: +pos.coords.longitude.toFixed(3),
          lat: +pos.coords.latitude.toFixed(3),
        });
        setLocating(false);
      },
      () => {
        setLocError(
          "Could not get your location. Type a place or nearby landmark instead.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    );
  };

  const updatePhoto = (id, patch) =>
    setPhotos((list) =>
      list.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );

  const addPhotos = (files) => {
    const room = MAX_PHOTOS - photos.length;
    for (const file of [...files].slice(0, Math.max(0, room))) {
      const id = newIdempotencyKey();
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        setPhotos((list) => [
          ...list,
          { id, preview, status: "error", error: `Over ${MAX_PHOTO_MB} MB` },
        ]);
        continue;
      }
      setPhotos((list) => [...list, { id, preview, status: "uploading" }]);
      const form = new FormData();
      form.append("file", file);
      apiFetch("/v1/field-reports/media", { method: "POST", body: form }).then(
        (res) =>
          updatePhoto(
            id,
            res.ok
              ? { status: "done", url: res.data.url }
              : {
                  status: "error",
                  error: res.offline ? "No connection" : res.error,
                },
          ),
      );
    }
    if (files.length > room)
      setState({
        status: "error",
        message: `You can add up to ${MAX_PHOTOS} photos.`,
      });
  };

  const removePhoto = (photo) => {
    URL.revokeObjectURL(photo.preview);
    previews.current.delete(photo.preview);
    setPhotos((list) => list.filter((p) => p.id !== photo.id));
  };

  const uploading = photos.some((p) => p.status === "uploading");

  /** What is still wrong on step `i`, or null. */
  const stepProblem = (i) => {
    if (i === 0) {
      if (!hazard) return "Choose what happened.";
      if (text.trim().length < MIN_DESCRIPTION)
        return `Describe what you see in at least ${MIN_DESCRIPTION} characters.`;
    }
    if (i === 1 && !districtId) return "Choose the district.";
    if (i === 2) {
      if (uploading) return "Wait for the photos to finish uploading.";
      if (photos.some((p) => p.status === "error"))
        return "Remove the photos that did not upload, or try adding them again.";
    }
    return null;
  };

  const goTo = (i) => {
    setState((s) => (s.status === "error" ? { status: "idle" } : s));
    setStep(i);
    // Announce the new step to screen readers and keyboard users.
    requestAnimationFrame(() => stepHeading.current?.focus());
  };

  const next = () => {
    const problem = stepProblem(step);
    if (problem) {
      setState({ status: "error", message: problem });
      return;
    }
    setDone((d) => (d.includes(step) ? d : [...d, step]));
    goTo(step + 1);
  };

  const keepDraft = () => {
    // The phone number stays out of the draft: it is personal and this browser may be shared.
    const ok = saveDraft(DRAFT_KEY, {
      hazard,
      text,
      districtId,
      placeText,
      coords,
      photos: photos.filter((p) => p.status === "done").map((p) => p.url),
      step,
      done,
    });
    if (ok) toast.success("Draft saved on this device.");
    else toast.error("This browser would not save the draft.");
  };

  const resumeDraft = () => {
    setHazard(draft.hazard ?? "");
    setText(draft.text ?? "");
    setDistrictId(draft.districtId ?? "");
    setPlaceText(draft.placeText ?? "");
    setCoords(draft.coords ?? null);
    setPhotos(
      (draft.photos ?? []).map((url) => ({
        id: url,
        preview: photoSrc(url),
        status: "done",
        url,
      })),
    );
    setDone(draft.done ?? []);
    setStep(draft.step ?? 0);
    setDraftHandled(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    const firstBad = [0, 1, 2].find((i) => stepProblem(i));
    if (firstBad !== undefined) {
      setState({ status: "error", message: stepProblem(firstBad) });
      return;
    }
    const description = text.trim();
    const place = placeText.trim();
    const hazardLabel =
      HAZARDS.find((h) => h.id === hazard)?.label ?? "Incident";
    const slug = hazard in CATEGORY_SLUG ? CATEGORY_SLUG[hazard] : hazard;
    const categoryId = slug
      ? (categories.data?.find((c) => c.slug === slug)?.id ?? null)
      : null;
    const entry = {
      key: newIdempotencyKey(),
      body: {
        district_id: districtId,
        category_id: categoryId,
        title: (place
          ? `${hazardLabel} near ${place}`
          : `${hazardLabel} report`
        ).slice(0, 255),
        description,
        source: "web",
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        location_name: place || null,
        media_urls: photos.map((p) => p.url),
        is_anonymous: !phone.trim(),
        reporter_phone: phone.trim() || null,
        report_metadata: {
          hazard,
          lang: "en",
          ...(disasterSlug ? { disaster_slug: disasterSlug } : {}),
        },
      },
    };
    setState({ status: "sending" });
    const result = await sendReport(entry);
    if (result.ok) {
      clearDraft(DRAFT_KEY);
      setState({ status: "sent", id: result.data?.id });
    } else if (result.offline) {
      enqueue(entry);
      setState({ status: "queued" });
    } else
      setState({
        status: "error",
        message: `Report not sent. ${result.error} Check the details and try again.`,
      });
  };

  if (state.status === "sent") {
    return (
      <div role="status" className={cn(card, "gap-3")}>
        <CheckCircle2 className="h-7 w-7 text-success" aria-hidden />
        <p className="font-display text-xl font-semibold">Report sent.</p>
        {state.id && (
          <p>
            Your reference is{" "}
            <strong className="tabular-nums">
              {state.id.slice(0, 8).toUpperCase()}
            </strong>
            . Quote it if you contact us about this report.
          </p>
        )}
        <p className="text-sm text-muted-foreground">
          What happens next: a reviewer compares your report with other reports
          and official sources. If it matches an incident, it is added to the
          map.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      {draft && !draftHandled && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm border border-primary/30 bg-accent px-4 py-3 text-sm"
        >
          <span className="font-medium">
            You have a report draft saved {savedAtText(draft.savedAt)}.
          </span>
          <Button type="button" size="sm" onClick={resumeDraft}>
            Continue draft
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              clearDraft(DRAFT_KEY);
              setDraftHandled(true);
            }}
          >
            Discard it
          </Button>
        </div>
      )}

      <div className={cn(card, "py-4 sm:py-5")}>
        <Stepper
          steps={STEPS}
          current={step}
          done={done}
          onSelect={goTo}
          label="Report steps"
        />
      </div>
      <h2 ref={stepHeading} tabIndex={-1} className="sr-only">
        {`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}`}
      </h2>
      {state.status === "queued" && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-sm border border-sev-watch/50 bg-sev-watch/10 px-3 py-2 text-sm"
        >
          <CloudOff className="h-4 w-4" aria-hidden />
          Saved, will send when online.
        </p>
      )}

      {step === 0 && (
        <Step n={1} title="What happened">
          <div
            className="flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="What happened"
          >
            {HAZARDS.map(({ id, label: name, icon: Icon }) => (
              <label key={id} className="cursor-pointer">
                <input
                  type="radio"
                  name="hazard"
                  value={id}
                  checked={hazard === id}
                  onChange={() => setHazard(id)}
                  className="peer sr-only"
                />
                <span className="flex min-h-11 items-center gap-2 rounded-sm border border-input bg-background px-4 text-sm font-medium transition-colors hover:border-primary/60 hover:bg-accent peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  {name}
                </span>
              </label>
            ))}
          </div>
          <label htmlFor="report-text" className={cn(label, "mt-2")}>
            What are you seeing?
          </label>
          <textarea
            id="report-text"
            rows={4}
            maxLength={2000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby="report-text-help"
            placeholder="For example: water is over the road by the market and still rising."
            className={field}
          />
          <p id="report-text-help" className="text-xs text-muted-foreground">
            At least {MIN_DESCRIPTION} characters. Do not include other
            people&apos;s names or phone numbers.
          </p>
        </Step>
      )}

      {step === 1 && (
        <Step n={2} title="Where" hint="Approximate location is fine.">
          <label htmlFor="report-district" className={label}>
            District
          </label>
          <select
            id="report-district"
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className={field}
            required
          >
            <option value="" disabled>
              {districts.isPending ? "Loading districts…" : "Choose a district"}
            </option>
            {districts.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          {districts.isError && (
            <p className="text-sm text-destructive">
              Districts could not load. Check your connection and reload the
              page.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="min-h-11"
              onClick={locate}
              disabled={locating}
            >
              {locating ? (
                <Loader2
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden
                />
              ) : (
                <LocateFixed aria-hidden />
              )}
              Use my location
            </Button>
            {coords && (
              <span className="text-sm" role="status">
                Location added (about {coords.lat}, {coords.lng}).{" "}
                <button
                  type="button"
                  className="font-medium text-primary underline"
                  onClick={() => setCoords(null)}
                >
                  Remove
                </button>
              </span>
            )}
          </div>
          {locError && <p className="text-sm text-destructive">{locError}</p>}
          <label htmlFor="report-place" className={label}>
            Place, village or landmark{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <input
            id="report-place"
            type="text"
            autoComplete="off"
            maxLength={200}
            value={placeText}
            onChange={(e) => setPlaceText(e.target.value)}
            className={field}
          />
        </Step>
      )}

      {step === 2 && (
        <Step
          n={3}
          title="Photos (optional)"
          hint={`Up to ${MAX_PHOTOS} photos, ${MAX_PHOTO_MB} MB each. Location data inside photos is removed when they upload.`}
        >
          {photos.length > 0 && (
            <ul
              className="grid grid-cols-3 gap-2 sm:grid-cols-5"
              aria-label="Added photos"
            >
              {photos.map((p, i) => (
                <li
                  key={p.id}
                  className="relative aspect-square overflow-hidden rounded-sm border bg-muted"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file the person picked */}
                  <img
                    src={p.preview}
                    alt={`Photo ${i + 1}`}
                    className={cn(
                      "size-full object-cover",
                      p.status !== "done" && "opacity-50",
                    )}
                  />
                  {p.status === "uploading" && (
                    <span
                      className="absolute inset-0 flex items-center justify-center"
                      role="status"
                      aria-label={`Uploading photo ${i + 1}`}
                    >
                      <Loader2
                        className="size-5 animate-spin text-foreground motion-reduce:animate-none"
                        aria-hidden
                      />
                    </span>
                  )}
                  {p.status === "error" && (
                    <span
                      role="alert"
                      className="absolute inset-x-0 bottom-0 bg-destructive px-1.5 py-1 text-xs font-medium text-white"
                    >
                      {p.error}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(p)}
                    aria-label={`Remove photo ${i + 1}`}
                    className="absolute top-1 right-1 flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <X className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {photos.length < MAX_PHOTOS && (
            <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-sm border-2 border-dashed border-input bg-muted/40 px-4 py-5 text-center text-sm transition-colors hover:border-primary/60 hover:bg-accent focus-within:border-primary focus-within:outline-2 focus-within:outline-ring">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  addPhotos(e.target.files);
                  e.target.value = "";
                }}
              />
              <span className="flex items-center gap-2 font-semibold text-primary">
                {photos.length ? (
                  <ImagePlus className="size-5" aria-hidden />
                ) : (
                  <Camera className="size-5" aria-hidden />
                )}
                {photos.length ? "Add another photo" : "Take or choose photos"}
              </span>
              <span className="text-xs text-muted-foreground">
                JPEG, PNG or WebP
              </span>
            </label>
          )}
        </Step>
      )}

      {step === 3 && (
        <Step n={4} title="Contact (optional)">
          <label htmlFor="report-phone" className={label}>
            Phone number for follow-up
          </label>
          <input
            id="report-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={field}
            aria-describedby="report-phone-help"
          />
          <p id="report-phone-help" className="text-sm text-muted-foreground">
            We may call or text to confirm details. Your number is never shown
            publicly and never shared. Leave it empty to report anonymously.
          </p>
        </Step>
      )}

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
        >
          {state.message}
        </p>
      )}

      {step === 4 && (
        <section className={card} aria-label="Check your report">
          <p className="text-lg font-semibold">Check your report</p>
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
            {[
              [
                "What happened",
                HAZARDS.find((h) => h.id === hazard)?.label ?? "—",
                0,
              ],
              ["What you see", text.trim() || "—", 0],
              [
                "District",
                districts.data?.find((d) => d.id === districtId)?.name ?? "—",
                1,
              ],
              [
                "Place",
                [
                  placeText.trim(),
                  coords && `about ${coords.lat}, ${coords.lng}`,
                ]
                  .filter(Boolean)
                  .join(", ") || "—",
                1,
              ],
              ["Photos", photos.length ? `${photos.length} added` : "None", 2],
              ["Contact", phone.trim() ? "Phone number added" : "Anonymous", 3],
            ].map(([term, value, at]) => (
              <div key={term} className="contents">
                <dt className="font-medium text-muted-foreground">{term}</dt>
                <dd className="flex items-start justify-between gap-3">
                  <span className="min-w-0 break-words whitespace-pre-line">
                    {value}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 text-sm font-medium text-primary underline"
                    onClick={() => goTo(at)}
                    aria-label={`Change ${term.toLowerCase()}`}
                  >
                    Change
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={keepDraft}
          disabled={state.status === "sending"}
        >
          <Save aria-hidden />
          Save draft
        </Button>
        <div className="ml-auto flex gap-2">
          {step > 0 && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="min-h-11"
              onClick={() => goTo(step - 1)}
              disabled={state.status === "sending"}
            >
              <ArrowLeft aria-hidden />
              Back
            </Button>
          )}
          <Button
            type="submit"
            size="lg"
            className="min-h-11 px-6"
            disabled={state.status === "sending" || (step === 2 && uploading)}
          >
            {(state.status === "sending" || (step === 2 && uploading)) && (
              <Loader2
                className="animate-spin motion-reduce:animate-none"
                aria-hidden
              />
            )}
            {step < STEPS.length - 1
              ? step === 2 && uploading
                ? "Uploading photos…"
                : "Next"
              : "Send report"}
            {step < STEPS.length - 1 && !(step === 2 && uploading) && (
              <ArrowRight aria-hidden />
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
