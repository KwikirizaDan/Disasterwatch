"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { cn } from "cn";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Theme choices. "system" is the default: it follows the device's light or dark setting. */
export const THEMES = [
  { id: "system", label: "Default", hint: "Follows your device", icon: Monitor },
  { id: "light", label: "Light", hint: "Always light", icon: Sun },
  { id: "dark", label: "Dark", hint: "Always dark", icon: Moon },
];

// The saved theme is only known in the browser; render a neutral state until then (no hydration mismatch).
const noop = () => () => {};
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

/** Three-way switch (Default, Light, Dark) for menus and settings. */
export function ThemeSegmented({ className }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const current = mounted ? theme ?? "system" : null;

  return (
    <div role="radiogroup" aria-label="Colour theme" className={cn("grid grid-cols-3 gap-1 rounded-sm bg-muted p-1", className)}>
      {THEMES.map(({ id, label, hint, icon: Icon }) => {
        const checked = current === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={checked}
            title={hint}
            onClick={() => setTheme(id)}
            className={cn(
              "flex min-h-9 items-center justify-center gap-1.5 rounded-sm px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              checked && "bg-card text-foreground shadow-sm ring-1 ring-border",
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
  );
}

/** Icon button that opens the same choice as a menu; for compact headers. */
export function ThemeMenuButton({ className }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const Icon = mounted && resolvedTheme === "dark" ? Moon : Sun;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Colour theme" className={cn("size-9 rounded-sm bg-card", className)}>
          <Icon className="size-4" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Colour theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={mounted ? theme ?? "system" : ""} onValueChange={setTheme}>
          {THEMES.map(({ id, label, hint, icon: ItemIcon }) => (
            <DropdownMenuRadioItem key={id} value={id}>
              <ItemIcon className="size-4 text-muted-foreground" aria-hidden />
              <span className="flex flex-col">
                <span>{label}</span>
                <span className="text-xs text-muted-foreground">{hint}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
