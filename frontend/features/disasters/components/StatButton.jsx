"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { VerificationChip } from "@/components/afd/StatusChips";
import RelativeTime from "@/components/afd/RelativeTime";
import { formatNumber } from "@/lib/format";

/**
 * StatButton (DESIGN.md §6, UI_SPEC.md §4): number at `selectedTime`, change vs previous day,
 * verification chip, source and age. Tap opens the breakdown sheet.
 */
export default function StatButton({ label, figure, onOpen }) {
  const { current, previous } = figure;
  const change = current && previous ? current.value - previous.value : null;
  const ChangeIcon = change == null || change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!current}
      aria-haspopup="dialog"
      className="glass glass-strong flex min-h-11 flex-col items-start gap-1.5 p-3 text-left transition-colors hover:bg-card disabled:cursor-default disabled:opacity-70"
      style={{ borderRadius: "var(--radius-control)" }}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-display text-stat font-semibold tabular">{current ? formatNumber(current.value) : "–"}</span>
      {current ? (
        <>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ChangeIcon className="h-3.5 w-3.5" aria-hidden />
            {change == null ? "No figure a day earlier" : change === 0 ? "No change since previous day" : `${change > 0 ? "+" : "−"}${formatNumber(Math.abs(change))} since previous day`}
          </span>
          <VerificationChip level={current.level} />
          <span className="text-xs text-muted-foreground">
            {current.source}, <RelativeTime iso={current.at} prefix="updated " />
          </span>
        </>
      ) : (
        <span className="text-xs text-muted-foreground">Not reported yet</span>
      )}
    </button>
  );
}
