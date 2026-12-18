"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, PanelsTopLeft } from "lucide-react";
import { UI_REFERENCE_SCREENS } from "@/features/ui-reference/screens";
import { PRIMARY_NAV, isActive } from "./navigation";

/** Desktop navigation (lg and up). Sentence case labels (DESIGN.md §4). */
export default function MainNav() {
  const pathname = usePathname();
  return (
    <nav className="mx-auto hidden min-w-0 lg:block" aria-label="Main">
      <ul className="flex items-center gap-1 rounded-full border bg-card/80 p-1">
        {PRIMARY_NAV.map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors ${
                  active ? "bg-ink text-white dark:bg-mist dark:text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="hidden h-4 w-4 2xl:block" strokeWidth={1.75} aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
        <li>
          <details className="group relative">
            <summary
              className={`flex min-h-11 cursor-pointer list-none items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors marker:hidden ${
                pathname.startsWith("/ui-reference")
                  ? "bg-ink text-white dark:bg-mist dark:text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <PanelsTopLeft className="hidden h-4 w-4 2xl:block" strokeWidth={1.75} aria-hidden />
              Screens
              <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <ul className="absolute right-0 z-[1000] mt-2 max-h-[70dvh] w-72 overflow-y-auto rounded-xl border bg-card p-2 text-foreground shadow-xl">
              {UI_REFERENCE_SCREENS.map((screen) => {
                const href = `/ui-reference/${screen.slug}`;
                const active = pathname === href;
                return (
                  <li key={screen.slug}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 flex-col justify-center rounded-lg px-3 py-1.5 text-sm hover:bg-muted ${active ? "bg-muted font-semibold" : ""}`}
                    >
                      <span>{screen.title}</span>
                      <span className="text-xs font-normal text-muted-foreground">{screen.description}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        </li>
      </ul>
    </nav>
  );
}
