"use client";
import { cn } from "cn";
import { FIELD, LABEL } from "@/features/auth/components/AuthScreen";

/**
 * Field lists drive every staff form. A field is `{ name, label, type, required, options, ... }`;
 * `type` is text (default), textarea, select, checkbox, number, date or datetime.
 */

/** Value shown in an input for a stored value. */
export function toInput(field, value) {
  if (value === null || value === undefined) return field.type === "checkbox" ? false : "";
  if (field.type === "datetime" && typeof value === "string") return value.slice(0, 16);
  return value;
}

/** Value sent to the API for an input value: empty optional fields become null. */
export function fromInput(field, value) {
  if (field.type === "checkbox") return Boolean(value);
  if (value === "" || value === undefined) return null;
  if (field.type === "number") return Number(value);
  if (field.type === "select" && field.numeric) return Number(value);
  if (field.type === "datetime") return new Date(value).toISOString();
  return value;
}

/** The fields shown for this item: create-only fields drop out when editing. */
export const visibleFields = (fields, item) => fields.filter((f) => !(item && f.createOnly));

export function initialValues(fields, item) {
  return Object.fromEntries(fields.map((f) => [f.name, toInput(f, item ? item[f.name] : f.defaultValue)]));
}

/** The API body for the current inputs. */
export function payloadFrom(fields, values, item) {
  return Object.fromEntries(visibleFields(fields, item).map((f) => [f.name, fromInput(f, values[f.name])]));
}

/** A value as people read it, for the summary before saving. */
export function displayValue(field, value) {
  if (field.type === "checkbox") return value ? "Yes" : "No";
  if (value === "" || value === null || value === undefined) return "—";
  if (field.type === "select") return field.options.find((o) => String(o.value) === String(value))?.label ?? String(value);
  return String(value);
}

/** True when a required field has no value. */
export const isMissing = (field, value) => field.required && field.type !== "checkbox" && (value === "" || value === null || value === undefined);

/** One labelled input. `wide` and textareas take the full row of a two-column grid. */
export function FieldControl({ field: f, value, onChange, disabled }) {
  const id = `field-${f.name}`;
  const common = { id, name: f.name, required: f.required, disabled };
  if (f.type === "checkbox") {
    return (
      <label htmlFor={id} className="flex cursor-pointer items-center gap-2 text-sm sm:col-span-2">
        <input {...common} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-primary" />
        {f.label}
      </label>
    );
  }
  let control;
  if (f.type === "textarea") {
    control = <textarea {...common} rows={4} maxLength={f.maxLength} value={value} onChange={(e) => onChange(e.target.value)} className={FIELD} />;
  } else if (f.type === "select") {
    control = (
      <select {...common} value={value} onChange={(e) => onChange(e.target.value)} className={FIELD}>
        {/* Required lists start empty so nobody files under the first option by accident. */}
        {(!f.required || value === "") && (
          <option value="" disabled={f.required}>
            {f.required ? "Choose…" : f.emptyLabel || "None"}
          </option>
        )}
        {f.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    const type = { number: "number", date: "date", datetime: "datetime-local" }[f.type] || f.type || "text";
    control = (
      <input
        {...common}
        type={type}
        step={f.step}
        min={f.min}
        max={f.max}
        minLength={f.minLength}
        maxLength={f.maxLength}
        pattern={f.pattern}
        placeholder={f.placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={FIELD}
      />
    );
  }
  return (
    <div className={cn("flex flex-col gap-1.5", (f.wide || f.type === "textarea") && "sm:col-span-2")}>
      <label htmlFor={id} className={LABEL}>
        {f.label}
        {!f.required && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {control}
      {f.hint && <p className="text-xs text-muted-foreground">{f.hint}</p>}
    </div>
  );
}
