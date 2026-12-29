"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  FileText,
  Home,
  Flag,
  Info,
  LayoutDashboard,
  ListChecks,
  LogIn,
  Map,
  MoveUpRight,
  Search,
  Telescope,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { MAP_STYLES } from "@/features/maps/lib/mapStyles";
import { useAuth } from "@/features/auth/AuthContext";

const ACTIONS = [
  {
    label: "Report an incident",
    href: "/report",
    icon: MoveUpRight,
    keywords: ["flood", "fire", "send", "tell"],
  },
  {
    label: "See active alerts",
    href: "/alerts",
    icon: BellRing,
    keywords: ["warning", "watch", "notifications"],
  },
  {
    label: "Sign in",
    href: "/login",
    icon: LogIn,
    keywords: ["account", "login"],
    signedOut: true,
  },
];

const PAGES = [
  { label: "Home", href: "/", icon: Home },
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    signedIn: true,
  },
  { label: "Disputed items", href: "/disputed-items", icon: Flag },
  { label: "Action plan", href: "/action-plan", icon: ListChecks },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Research", href: "/research", icon: Telescope },
  { label: "About us", href: "/about", icon: Info },
  { label: "All maps", href: "/maps", icon: Map },
];

/**
 * Command palette for the header (shadcn command + cmdk): act, jump to a page, or open a map
 * style. Opens with Ctrl+K or Cmd+K, or from the header button. Sits above the sticky header.
 */
/** `variant="field"` draws the trigger as a search box (portal header); the default is the site's icon button. */
export default function CommandMenu({ variant }) {
  const [open, setOpen] = useState(false);
  // Shortcut hint per platform; the server render assumes Ctrl.
  const mac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );
  const router = useRouter();
  const { isAuthenticated = false } = useAuth() ?? {};
  // Show only what the visitor can open: no "Dashboard" when signed out, no "Sign in" when signed in.
  const visible = (item) =>
    item.signedIn ? isAuthenticated : item.signedOut ? !isAuthenticated : true;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = (href) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      {variant === "field" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search or jump to a page"
          aria-keyshortcuts="Control+K Meta+K"
          className="flex h-9 w-full max-w-72 items-center gap-2 rounded-sm border bg-muted/60 pr-1.5 pl-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Search className="size-4" aria-hidden />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="hidden items-center gap-0.5 rounded-sm border bg-card px-1.5 py-0.5 font-mono text-[11px] sm:inline-flex">
            {mac ? "⌘ K" : "Ctrl K"}
          </kbd>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search or jump to a page"
          aria-keyshortcuts="Control+K Meta+K"
          className="surface-float flex h-11 items-center gap-2 rounded-sm pl-3 pr-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Search className="h-4 w-4 text-foreground" aria-hidden />
          <span className="hidden 2xl:inline">Search or jump</span>
          <kbd className="hidden rounded-md border bg-muted px-1.5 py-0.5 font-sans text-xs text-muted-foreground sm:inline">
            {mac ? "⌘K" : "Ctrl K"}
          </kbd>
        </button>
      )}

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search or jump"
        description="Report an incident, open a page or choose a map."
        className="z-[1201] sm:max-w-lg"
        overlayClassName="z-[1200]"
      >
        <CommandInput placeholder="Type a page, map or action" />
        <CommandList className="max-h-[min(60vh,420px)]">
          <CommandEmpty>
            Nothing matches. Try a page name or a map like rainfall.
          </CommandEmpty>
          <CommandGroup heading="Act">
            {ACTIONS.filter(visible).map(
              ({ label, href, icon: Icon, keywords }) => (
                <CommandItem
                  key={href}
                  value={label}
                  keywords={keywords}
                  onSelect={() => go(href)}
                >
                  <Icon
                    className={
                      href === "/report" ? "text-sev-warning" : undefined
                    }
                    aria-hidden
                  />
                  {label}
                </CommandItem>
              ),
            )}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Go to">
            {PAGES.filter(visible).map(({ label, href, icon: Icon }) => (
              <CommandItem key={href} value={label} onSelect={() => go(href)}>
                <Icon aria-hidden />
                {label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Maps">
            {MAP_STYLES.map((style) => (
              <CommandItem
                key={style.id}
                value={`${style.name} map`}
                keywords={[style.category]}
                onSelect={() => go(`/maps/${style.id}`)}
              >
                <Map aria-hidden />
                <span className="truncate">{style.name}</span>
                <CommandShortcut className="tracking-normal">
                  {style.category}
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
