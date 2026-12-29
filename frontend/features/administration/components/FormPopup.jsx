"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/auth/components/AuthScreen";
import { FieldControl, initialValues, payloadFrom, visibleFields } from "./formFields";

/**
 * A short form (fewer than four inputs) in a pop-up. `onSubmit(values)` is async and throws an
 * Error with the API's message, which stays in the pop-up so nothing typed is lost.
 * `children` appear above the fields, for context such as a report's text and photos.
 */
export default function FormPopup({ open, onOpenChange, title, description, fields, item, submitLabel, onSubmit, validate, formId = "popup-form", children }) {
  const [values, setValues] = useState(() => initialValues(fields, item));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const shown = visibleFields(fields, item);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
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
    } catch (err) {
      setError(err?.message || "Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && onOpenChange(next)}>
      <DialogContent className="z-[1201] max-h-[90dvh] overflow-y-auto sm:max-w-lg" overlayClassName="z-[1200]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription className="line-clamp-2">{description}</DialogDescription>}
        </DialogHeader>
        <form id={formId} onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-busy={busy}>
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          {children && <div className="sm:col-span-2">{children}</div>}
          {shown.map((f) => (
            <FieldControl key={f.name} field={f} value={values[f.name]} disabled={busy} onChange={(v) => setValues((s) => ({ ...s, [f.name]: v }))} />
          ))}
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" form={formId} disabled={busy}>
            {busy && <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden />}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
