"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronRight, Inbox } from "lucide-react";
import CommandMenu from "@/components/layout/CommandMenu";
import { ThemeMenuButton } from "@/components/layout/ThemeSwitcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import { useAuth } from "@/features/auth/AuthContext";
import { apiQuery, withParams } from "@/lib/query";
import PortalSidebar, { crumbFor, initials } from "./PortalSidebar";

/** A square icon button with an optional dot, as in the reference header. */
function HeaderIcon({ href, label, icon: Icon, dot }) {
  return (
    <Button variant="outline" size="icon" asChild className="relative size-9 rounded-sm bg-card">
      <Link href={href} aria-label={label}>
        <Icon className="size-4" aria-hidden />
        {dot && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-sev-warning ring-2 ring-card" aria-hidden />}
      </Link>
    </Button>
  );
}

function HeaderActions() {
  const { user, isStaff } = useAuth();
  // Staff see a dot on the inbox while field reports wait for a decision.
  const pending = useQuery({
    queryKey: ["admin", "reports", "pending-count"],
    queryFn: () => apiQuery(withParams("/v1/field-reports", { status: "pending", limit: 1 })).then((d) => d.total),
    enabled: isStaff,
    staleTime: 60_000,
  });
  const waiting = pending.data ?? 0;
  return (
    <div className="ml-auto flex items-center gap-2">
      <div className="hidden w-64 md:block">
        <CommandMenu variant="field" />
      </div>
      <div className="md:hidden">
        <CommandMenu />
      </div>
      <ThemeMenuButton />
      <HeaderIcon href="/alerts" label="Active alerts" icon={Bell} />
      {isStaff && <HeaderIcon href="/admin/reports" label={waiting ? `${waiting} field reports to review` : "Field reports"} icon={Inbox} dot={waiting > 0} />}
      <Link href="/profile" aria-label="Your profile" className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <Avatar className="size-9 rounded-sm ring-1 ring-border">
          <AvatarFallback className="rounded-sm bg-primary text-sm text-primary-foreground">{initials(user?.name)}</AvatarFallback>
        </Avatar>
      </Link>
    </div>
  );
}

/**
 * The signed-in portal frame, after the dashboard reference: an inset sidebar, a header with a
 * breadcrumb, search and quick icons, and a content area. Public pages keep the site's header.
 * `title` names the page for the browser and screen readers; the breadcrumb shows where it sits.
 */
export default function PortalShell({ title, description, allowedRoles, children }) {
  const pathname = usePathname();
  const crumbs = crumbFor(pathname);
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <TooltipProvider delayDuration={0}>
        <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 64)", "--header-height": "calc(var(--spacing) * 14)" }}>
          <PortalSidebar variant="inset" />
          <SidebarInset>
            <header className="sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 rounded-t-[inherit] border-b bg-background/90 backdrop-blur">
              <div className="flex w-full items-center gap-3 px-4 lg:px-6">
                <SidebarTrigger className="-ml-1" aria-label="Show or hide the sidebar" />
                <nav aria-label="Breadcrumb" className="min-w-0">
                  <ol className="flex items-center gap-1.5 text-sm">
                    {crumbs.map((c, i) => {
                      const last = i === crumbs.length - 1;
                      return (
                        <li key={c} className={last ? "flex min-w-0 items-center gap-1.5 font-medium" : "hidden items-center gap-1.5 text-muted-foreground sm:flex"} aria-current={last ? "page" : undefined}>
                          {i > 0 && <ChevronRight className="hidden size-3.5 text-muted-foreground sm:block" aria-hidden />}
                          <span className="truncate">{c}</span>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
                <h1 className="sr-only">{title}</h1>
                <HeaderActions />
              </div>
            </header>
            <main id="main" className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
              {description && <p className="max-w-[70ch] text-sm text-muted-foreground">{description}</p>}
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </ProtectedRoute>
  );
}
