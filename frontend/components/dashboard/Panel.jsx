"use client";
import { useId } from "react";
import { Info } from "lucide-react";
import { cn } from "cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** An info icon that explains a figure on hover or focus. */
export function InfoTip({ text, className }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn("inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring", className)}
          aria-label={text}
        >
          <Info className="size-3.5" aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-64">{text}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The dashboard's two-layer frame: a muted tray with a title row (title, info, actions) holding a
 * raised card. KPI cards, charts and tables all sit in it, so the page reads as one system.
 */
export default function Panel({ title, info, actions, footer, className, bodyClassName, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn("flex min-w-0 flex-col rounded-sm bg-muted p-1 shadow-card ring-1 ring-border/70", className)}>
      <div className="flex min-h-10 flex-wrap items-center gap-x-2 gap-y-1 px-3 py-1.5">
        <h2 id={id} className="text-sm font-medium text-muted-foreground">
          {title}
        </h2>
        {info && <InfoTip text={info} />}
        {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className={cn("min-w-0 flex-1 rounded-sm bg-card p-4 ring-1 ring-border", bodyClassName)}>{children}</div>
      {footer && <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">{footer}</div>}
    </section>
  );
}
