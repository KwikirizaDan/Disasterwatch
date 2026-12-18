"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { REPORT_STATUS } from "@/lib/vocab";

/** Maps API report statuses onto the four public states in UI_SPEC.md §5. */
const FROM_API = {
  pending: "received",
  received: "received",
  needs_review: "under_review",
  under_review: "under_review",
  linked: "linked",
  verified: "linked",
  rejected: "not_published",
  duplicate: "linked",
  not_published: "not_published",
};
const ORDER = ["received", "under_review", "linked"];

/** Report status (UI_SPEC.md §5): Received, Under review, Linked to disaster, or Not published. */
export default function ReportStatus({ code }) {
  const [state, setState] = useState({ status: "loading" });

  const load = useCallback(async () => {
    const res = await apiFetch(`/v1/reports/${encodeURIComponent(code)}`);
    if (res.ok) setState({ status: "ok", value: FROM_API[res.data?.status] ?? "received" });
    else if (res.status === 404) setState({ status: "missing" });
    else setState({ status: "error", message: res.error });
  }, [code]);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/v1/reports/${encodeURIComponent(code)}`).then((res) => {
      if (cancelled) return;
      if (res.ok) setState({ status: "ok", value: FROM_API[res.data?.status] ?? "received" });
      else if (res.status === 404) setState({ status: "missing" });
      else setState({ status: "error", message: res.error });
    });
    return () => {
      cancelled = true;
    };
  }, [code]);

  if (state.status === "loading") {
    return (
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        Loading report status
      </p>
    );
  }
  if (state.status === "missing") {
    return <p role="alert">No report found with code {code}. Check the code and try again.</p>;
  }
  if (state.status === "error") {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>Could not load the status. {state.message}</p>
        <Button
          variant="outline"
          size="lg"
          className="min-h-11"
          onClick={() => {
            setState({ status: "loading" });
            load();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  const current = state.value;
  const steps = current === "not_published" ? ["received", "under_review", "not_published"] : ORDER;
  const reached = steps.indexOf(current);
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={s} aria-current={s === current ? "step" : undefined} className={`flex gap-3 ${i > reached ? "opacity-60" : ""}`}>
          <span
            className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${i <= reached ? "bg-ink text-white dark:bg-mist dark:text-foreground" : "bg-card"}`}
            aria-hidden
          >
            {i + 1}
          </span>
          <div>
            <p className="font-medium">
              {REPORT_STATUS[s].label}
              {s === current && <span className="sr-only"> (current status)</span>}
            </p>
            <p className="text-sm text-muted-foreground">{REPORT_STATUS[s].text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
