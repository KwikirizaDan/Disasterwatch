"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Stepper from "@/components/forms/Stepper";
import { FormError } from "@/features/auth/components/AuthScreen";
import { clearDraft, loadDraft, saveDraft, savedAtText } from "@/lib/drafts";
import {
  FieldControl,
  displayValue,
  initialValues,
  isMissing,
  payloadFrom,
  visibleFields,
} from "./formFields";

/**
 * A longer form as a wizard, shown inline in the middle of the page. `steps` groups field names
 * (`[{ title, fields: [...] }]`); a last "Check and save" step lists every answer. Finished steps
 * are ticked in the stepper. "Save draft" keeps the answers in this browser under `draftKey`,
 * and they come back the next time the same form is opened.
 *
 * `onSubmit(values)` is async and throws an Error with the API's message.
 */
export default function FormWizard({
  title,
  description,
  fields,
  steps,
  item,
  submitLabel,
  onSubmit,
  onCancel,
  validate,
  draftKey,
}) {
  const shown = visibleFields(fields, item);
  const byName = Object.fromEntries(shown.map((f) => [f.name, f]));
  const groups = (
    steps ?? [{ title: "Details", fields: shown.map((f) => f.name) }]
  )
    .map((s) => ({ ...s, fields: s.fields.filter((n) => byName[n]) }))
    .filter((s) => s.fields.length);
  const allSteps = [...groups, { title: "Check and save", review: true }];

  const [draft] = useState(() => (draftKey ? loadDraft(draftKey) : null));
  const [values, setValues] = useState(() => ({
    ...initialValues(fields, item),
    ...(draft?.values ?? {}),
  }));
  const [step, setStep] = useState(() =>
    Math.min(draft?.step ?? 0, allSteps.length - 1),
  );
  const [done, setDone] = useState(() => draft?.done ?? []);
  const [restored, setRestored] = useState(Boolean(draft));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);
  const headingRef = useRef(null);
  const firstRender = useRef(true);

  // Move focus to the step heading when the step changes, so screen readers announce it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const current = allSteps[step];
  const missing = shown.filter((f) => isMissing(f, values[f.name]));
  const markDone = (i) => setDone((d) => (d.includes(i) ? d : [...d, i]));

  const go = (i) => {
    setError("");
    setStep(i);
  };

  const next = () => {
    if (!formRef.current.reportValidity()) return;
    markDone(step);
    go(step + 1);
  };

  const submit = async () => {
    if (missing.length) {
      setError(`Fill in: ${missing.map((f) => f.label).join(", ")}.`);
      return;
    }
    const payload = payloadFrom(fields, values, item);
    const problem = validate?.(payload);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onSubmit(payload);
      if (draftKey) clearDraft(draftKey);
    } catch (err) {
      setError(err?.message || "Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const keepDraft = () => {
    if (saveDraft(draftKey, { values, step, done }))
      toast.success("Draft saved in this browser.");
    else
      toast.error(
        "This browser would not save the draft. Check its storage settings.",
      );
  };

  const discardDraft = () => {
    clearDraft(draftKey);
    setValues(initialValues(fields, item));
    setStep(0);
    setDone([]);
    setRestored(false);
  };

  return (
    // The portal panel frame (components/dashboard/Panel): a muted tray with the title, a raised card inside.
    <section
      aria-labelledby="wizard-title"
      className="mx-auto flex w-full max-w-3xl flex-col rounded-sm bg-muted p-1 shadow-card ring-1 ring-border/70"
    >
      <div className="flex items-start justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <h2 id="wizard-title" className="font-display text-xl font-semibold">
            {title}
          </h2>
          {description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close without saving"
        >
          <X aria-hidden />
        </Button>
      </div>

      <div className="flex flex-col gap-5 rounded-sm bg-card p-5 ring-1 ring-border sm:p-8">
        {restored && draft && (
          <div
            role="status"
            className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm border border-primary/30 bg-accent px-3 py-2 text-sm"
          >
            <span>Draft from {savedAtText(draft.savedAt)} restored.</span>
            <button
              type="button"
              className="font-medium text-primary underline"
              onClick={discardDraft}
            >
              Start over
            </button>
          </div>
        )}

        <Stepper
          steps={allSteps}
          current={step}
          done={done}
          onSelect={go}
          label={`${title} steps`}
        />

        <form
          ref={formRef}
          noValidate={Boolean(current.review)}
          onSubmit={(e) => {
            e.preventDefault();
            if (current.review) submit();
            else next();
          }}
          className="flex flex-col gap-4"
          aria-busy={busy}
        >
          <h3
            ref={headingRef}
            tabIndex={-1}
            className="text-base font-semibold outline-none"
          >
            {current.title}
          </h3>
          <FormError message={error} />

          {current.review ? (
            <div className="flex flex-col gap-4">
              {groups.map((g, gi) => (
                <div key={g.title} className="rounded-sm border">
                  <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2">
                    <p className="text-sm font-semibold">{g.title}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => go(gi)}
                    >
                      Change
                    </Button>
                  </div>
                  <dl className="grid gap-x-6 gap-y-2 px-4 py-3 text-sm sm:grid-cols-[minmax(8rem,auto)_1fr]">
                    {g.fields.map((name) => {
                      const f = byName[name];
                      const gap = isMissing(f, values[name]);
                      return (
                        <div key={name} className="contents">
                          <dt className="text-muted-foreground">{f.label}</dt>
                          <dd
                            className={
                              gap
                                ? "font-medium text-destructive"
                                : "break-words whitespace-pre-line"
                            }
                          >
                            {gap ? "Missing" : displayValue(f, values[name])}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {current.fields.map((name) => (
                <FieldControl
                  key={name}
                  field={byName[name]}
                  value={values[name]}
                  disabled={busy}
                  onChange={(v) => setValues((s) => ({ ...s, [name]: v }))}
                />
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t pt-4">
            {draftKey && (
              <Button
                type="button"
                variant="ghost"
                onClick={keepDraft}
                disabled={busy}
              >
                <Save aria-hidden />
                Save draft
              </Button>
            )}
            <div className="ml-auto flex gap-2">
              {step > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => go(step - 1)}
                  disabled={busy}
                >
                  <ArrowLeft aria-hidden />
                  Back
                </Button>
              )}
              <Button type="submit" disabled={busy}>
                {busy && (
                  <Loader2
                    className="animate-spin motion-reduce:animate-none"
                    aria-hidden
                  />
                )}
                {current.review ? submitLabel : "Next"}
                {!current.review && <ArrowRight aria-hidden />}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
