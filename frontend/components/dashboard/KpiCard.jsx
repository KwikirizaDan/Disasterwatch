"use client";
import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";
import Sparkbars from "@/components/charts/Sparkbars";
import Panel, { FIGURE, InfoTip, LABEL } from "./Panel";

/** "+2 on last week": the change in neutral ink, because more incidents is not good news. */
export function Delta({ change, period = "on last week" }) {
  if (change === null || change === undefined) return null;
  const Icon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : null;
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground">
      {Icon && <Icon className="size-3.5 text-foreground" aria-hidden />}
      <span className="font-mono font-medium text-foreground tabular-nums">{change === 0 ? "No change" : `${change > 0 ? "+" : ""}${change}`}</span>
      {period}
    </span>
  );
}

/**
 * A headline figure, after the dashboard reference: inside the raised card, a monospace label over
 * a big monospace number with 14-day bars on the right; in the tray below, an explanation and the
 * week-on-week change.
 *
 * The label links to `href`, or is a button that calls `onSelect` (to filter a table below);
 * `active` marks the card whose filter is applied.
 */
export default function KpiCard({ label, value, href, onSelect, active, spark, change, info, failed, footnote }) {
  const labelClass = cn(LABEL, "w-fit rounded-sm text-left text-muted-foreground hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring");
  const title = href ? (
    <Link href={href} className={labelClass}>
      {label}
    </Link>
  ) : onSelect ? (
    <button type="button" onClick={onSelect} aria-pressed={Boolean(active)} className={cn(labelClass, active && "text-foreground")}>
      {label}
    </button>
  ) : (
    <span className={cn(LABEL, "text-muted-foreground")}>{label}</span>
  );
  return (
    <Panel
      className={cn(active && "ring-2 ring-primary/50")}
      bodyClassName="flex items-end justify-between gap-3 px-4 py-3"
      footer={
        <>
          {info ? <InfoTip text={info} /> : <span />}
          {footnote ? <span className="text-muted-foreground">{footnote}</span> : <Delta change={change} />}
        </>
      }
    >
      <div className="flex min-w-0 flex-col gap-2">
        {title}
        <div className={cn(FIGURE, "text-[28px] leading-none")}>
          {failed ? "—" : value === undefined || value === null ? <Skeleton className="h-7 w-16" /> : value.toLocaleString()}
        </div>
      </div>
      {spark && <Sparkbars values={spark} />}
    </Panel>
  );
}

/** Four KPI cards in a row on wide screens, two on medium, one on phones. */
export function KpiGrid({ children, label = "Headline figures" }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-1 gap-3 @xl/main:grid-cols-2 @3xl/main:grid-cols-4">
      {children}
    </div>
  );
}
