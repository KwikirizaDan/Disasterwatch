"use client";
import { useId } from "react";
import { Info } from "lucide-react";
import { cn } from "cn";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/** The reference's label voice: small monospace capitals with open tracking. */
export const LABEL = "font-mono text-[11px] font-medium uppercase tracking-[0.08em]";
/** Big figures: monospace, bold, tabular. */
export const FIGURE = "font-mono font-semibold tabular-nums tracking-tight";

/** An info icon that explains a figure on hover or focus. Carries its own provider, so it works on public pages too. */
export function InfoTip({ text, className }) {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={cn(
              "inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
              className,
            )}
            aria-label={text}
          >
            <Info className="size-3.5" aria-hidden />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-64">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/**
 * The portal's two-layer frame, after the dashboard reference: a muted tray whose title row holds
 * a monospace label, an info icon and actions, around a raised white card. KPI cards, charts,
 * tables and forms all sit in it, so every page reads as one system.
 */
export default function Panel({ title, info, actions, footer, className, bodyClassName, children }) {
  const id = useId();
  return (
    <section aria-labelledby={title ? id : undefined} className={cn("flex min-w-0 flex-col rounded-sm bg-muted p-1 shadow-card ring-1 ring-border/70", className)}>
      {title && (
        <div className="flex min-h-10 flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1.5">
          <h2 id={id} className={cn(LABEL, "text-muted-foreground")}>
            {title}
          </h2>
          {info && <InfoTip text={info} />}
          {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn("min-w-0 flex-1 rounded-sm bg-card p-4 ring-1 ring-border", bodyClassName)}>{children}</div>
      {footer && <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">{footer}</div>}
    </section>
  );
}
