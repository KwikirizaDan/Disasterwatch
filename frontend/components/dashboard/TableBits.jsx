"use client";
import { forwardRef } from "react";
import { MoreHorizontal, Search } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** The bordered ⋯ button that opens a row's actions menu. Use inside `DropdownMenuTrigger asChild`. */
export const RowActionsButton = forwardRef(function RowActionsButton({ name, className, ...props }, ref) {
  return (
    <Button ref={ref} variant="outline" size="icon-sm" aria-label={`Actions for ${name}`} className={cn("data-[state=open]:bg-muted", className)} {...props}>
      <MoreHorizontal aria-hidden />
    </Button>
  );
});

/** The ⋯ button in a panel's title row, for actions on the whole table. */
export const PanelMenuButton = forwardRef(function PanelMenuButton({ label, className, ...props }, ref) {
  return (
    <Button ref={ref} variant="outline" size="icon-sm" aria-label={label} className={cn("size-7 rounded-full bg-card data-[state=open]:bg-muted", className)} {...props}>
      <MoreHorizontal aria-hidden />
    </Button>
  );
});

/** A search box with an icon, sized for a panel's title row. */
export function SearchField({ label, className, ...props }) {
  return (
    <div role="search" className={cn("relative w-full sm:w-56", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input type="search" aria-label={label} className="h-8 bg-card pl-8" {...props} />
    </div>
  );
}

/** A page's opening row: a heading and a line of context, with actions on the right. */
export function PageHeading({ title, description, actions }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-0">
        <h2 className="text-[26px] leading-tight font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-0.5 max-w-[70ch] text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
