"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { Button } from "../ui/button";
import { ThemeToggle } from "./ThemeToggle";
import Logo from "./Logo";
import MainNav from "./MainNav";
import MobileNav from "./MobileNav";
import HeaderSearch from "./HeaderSearch";
import { AccountLink, HeaderIconLinks, SubscribeButton } from "./HeaderActions";

/**
 * Top bar (UI_SPEC.md §3): logo, nav, search, Subscribe, account.
 * The `active` prop is still accepted for existing pages; the active item now comes from the URL.
 * `floating` renders the bar as a glass panel for full-screen map pages (DESIGN.md §5).
 */
// eslint-disable-next-line no-unused-vars
export default function SiteHeader({ active, floating = false }) {
  const [open, setOpen] = useState(false);

  return (
    <header
      className={
        floating
          ? "glass glass-strong relative z-40 mx-2 mt-2 sm:mx-4 sm:mt-3"
          : "sticky top-0 z-40 border-b bg-background/90 backdrop-blur"
      }
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow"
      >
        Skip to main content
      </a>
      <div className="flex w-full items-center gap-3 px-4 py-2.5 lg:px-6">
        <Logo />
        <MainNav />
        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          <HeaderSearch className="hidden w-56 md:block lg:hidden 2xl:block 2xl:w-64" />
          <Link
            href="/search"
            aria-label="Search places and disasters"
            title="Search"
            className="hidden size-11 items-center justify-center rounded-full border bg-card hover:bg-muted lg:flex 2xl:hidden"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
          </Link>
          <HeaderIconLinks className="hidden 2xl:flex" />
          <SubscribeButton className="hidden sm:inline-flex" />
          <AccountLink className="hidden sm:inline-flex" />
          <ThemeToggle />
          <Button
            variant="outline"
            size="icon"
            className="size-11 lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && <MobileNav onNavigate={() => setOpen(false)} />}
    </header>
  );
}
