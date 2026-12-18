"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UI_REFERENCE_SCREENS } from "@/features/ui-reference/screens";
import { PRIMARY_NAV, isActive } from "./navigation";
import { AccountLink, SubscribeButton } from "./HeaderActions";
import HeaderSearch from "./HeaderSearch";

/** Collapsible navigation shown below lg. */
export default function MobileNav({ onNavigate }) {
  const pathname = usePathname();
  return (
    <nav id="mobile-nav" className="border-t lg:hidden" aria-label="Main">
      <div className="px-4 pt-3 md:hidden">
        <HeaderSearch />
      </div>
      <ul className="grid w-full grid-cols-2 gap-1 px-4 py-3 sm:grid-cols-3">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item, pathname);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-3 text-sm hover:bg-muted ${
                  active ? "bg-muted font-semibold" : ""
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <details className="border-t px-4 py-2">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between font-medium">
          Reference screens
          <span className="text-xs text-muted-foreground">{UI_REFERENCE_SCREENS.length} pages</span>
        </summary>
        <ul className="grid gap-1 pb-2 sm:grid-cols-2">
          {UI_REFERENCE_SCREENS.map((screen) => {
            const href = `/ui-reference/${screen.slug}`;
            const active = pathname === href;
            return (
              <li key={screen.slug}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-sm hover:bg-muted ${active ? "bg-muted font-semibold" : ""}`}
                >
                  {screen.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </details>
      <div className="flex w-full gap-2 px-4 pb-3 sm:hidden">
        <SubscribeButton className="flex-1" onClick={onNavigate} />
        <AccountLink className="flex-1" onClick={onNavigate} />
      </div>
    </nav>
  );
}
