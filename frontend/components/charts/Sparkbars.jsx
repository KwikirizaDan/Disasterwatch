import { cn } from "cn";

/**
 * A tiny bar sparkline for a KPI card: one thin bar per value, the last one dark. Decorative:
 * the card's number and footer carry the figures, so it is hidden from screen readers.
 */
export default function Sparkbars({ values, className }) {
  const peak = Math.max(1, ...values);
  return (
    <div aria-hidden className={cn("flex h-10 items-end gap-[3px]", className)}>
      {values.map((v, i) => (
        <span
          key={i}
          className={cn("w-[2px] rounded-full", i === values.length - 1 ? "bg-foreground" : "bg-muted-foreground/35")}
          style={{ height: `${Math.max(8, (v / peak) * 100)}%` }}
        />
      ))}
    </div>
  );
}
