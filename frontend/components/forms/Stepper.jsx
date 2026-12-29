"use client";
import { Check } from "lucide-react";
import { cn } from "cn";

/**
 * Wizard progress: every step with its number, a tick on finished steps, and the current step
 * marked. Finished steps, and the next one, can be opened directly.
 */
export default function Stepper({ steps, current, done, onSelect, label = "Progress" }) {
  const reachable = (i) => i === current || done.includes(i) || done.includes(i - 1);
  return (
    <nav aria-label={label}>
      <ol className="flex items-start">
        {steps.map((step, i) => {
          const finished = done.includes(i) && i !== current;
          const active = i === current;
          return (
            <li key={step.title} className="relative flex min-w-0 flex-1 flex-col items-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn("absolute top-4 right-1/2 left-[-50%] h-0.5 -translate-y-1/2", done.includes(i - 1) ? "bg-primary" : "bg-border")}
                />
              )}
              <button
                type="button"
                onClick={() => onSelect(i)}
                disabled={!reachable(i)}
                aria-current={active ? "step" : undefined}
                className="group relative z-10 flex flex-col items-center gap-1.5 rounded-sm px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors",
                    finished && "border-primary bg-primary text-primary-foreground",
                    active && "border-primary bg-background text-primary ring-4 ring-primary/15",
                    !finished && !active && "border-input bg-background text-muted-foreground",
                  )}
                >
                  {finished ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span className={cn("max-w-28 truncate text-xs font-medium", active ? "text-foreground" : "text-muted-foreground", "hidden sm:block")}>
                  {step.title}
                </span>
                <span className="sr-only">
                  {`Step ${i + 1} of ${steps.length}: ${step.title}${finished ? ", done" : active ? ", current" : ""}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-sm font-medium sm:hidden" aria-hidden>
        Step {current + 1} of {steps.length}: {steps[current].title}
      </p>
    </nav>
  );
}
