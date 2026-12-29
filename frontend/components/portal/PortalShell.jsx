"use client";
import Link from "next/link";
import { Globe, MoveUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/features/auth/components/ProtectedRoute";
import PortalSidebar from "./PortalSidebar";

/**
 * The signed-in portal frame, after shadcn's dashboard-01 block: an inset sidebar, a slim header
 * with the page title, and a content area. Public pages keep the site's global header.
 */
export default function PortalShell({ title, description, actions, allowedRoles, children }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <TooltipProvider delayDuration={0}>
        <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 64)", "--header-height": "calc(var(--spacing) * 14)" }}>
          <PortalSidebar variant="inset" />
          <SidebarInset>
            <header className="sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 rounded-t-[inherit] border-b bg-background/90 backdrop-blur">
              <div className="flex w-full items-center gap-2 px-4 lg:px-6">
                <SidebarTrigger className="-ml-1" aria-label="Show or hide the sidebar" />
                <h1 className="truncate text-base font-semibold">{title}</h1>
                <div className="ml-auto flex items-center gap-2">
                  {actions}
                  <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                    <Link href="/report">
                      <MoveUpRight className="text-sev-warning" aria-hidden />
                      Report
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/">
                      <Globe aria-hidden />
                      Public site
                    </Link>
                  </Button>
                </div>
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
