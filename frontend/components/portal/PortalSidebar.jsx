"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  ChevronsUpDown,
  ClipboardList,
  Globe,
  MoveUpRight,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Siren,
  Tags,
  UserRound,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/layout/Logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/features/auth/AuthContext";

/** Portal navigation, grouped by job. Each group lists only what the role can open. */
export const GROUPS = [
  { label: "Overview", items: [{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard }] },
  {
    label: "Operations",
    staff: true,
    items: [
      { title: "Events", url: "/admin/events", icon: Siren },
      { title: "Field reports", url: "/admin/reports", icon: ClipboardList },
    ],
  },
  {
    label: "Setup",
    admin: true,
    items: [
      { title: "Districts", url: "/admin/districts", icon: MapPinned },
      { title: "Categories", url: "/admin/categories", icon: Tags },
      { title: "Users", url: "/admin/users", icon: Users },
    ],
  },
  { label: "Account", items: [{ title: "Profile", url: "/profile", icon: UserRound }] },
];

/** The breadcrumb for a path: its group and page names, e.g. ["Operations", "Events"]. */
export function crumbFor(pathname) {
  for (const g of GROUPS) {
    const item = g.items.find((i) => pathname === i.url || pathname.startsWith(`${i.url}/`));
    if (item) return [g.label, item.title];
  }
  return ["Portal"];
}

export function initials(name) {
  return (name || "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function NavUser() {
  const { user, logout } = useAuth();
  const { isMobile } = useSidebar();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="h-14 rounded-sm bg-card shadow-xs ring-1 ring-border hover:bg-card data-[state=open]:bg-card">
              <span className="relative">
                <Avatar className="size-9 rounded-sm">
                  <AvatarFallback className="rounded-sm bg-primary text-primary-foreground">{initials(user?.name)}</AvatarFallback>
                </Avatar>
                <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-success ring-2 ring-card" aria-hidden />
              </span>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{user?.name}</span>
                <span className="truncate text-xs capitalize text-muted-foreground">{user?.role}</span>
              </div>
              <ChevronDown className="ml-auto size-4 text-muted-foreground" aria-hidden />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width) min-w-56" side={isMobile ? "bottom" : "right"} align="end" sideOffset={4}>
            <DropdownMenuLabel className="font-normal">
              <span className="block truncate font-medium">{user?.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{user?.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <UserRound aria-hidden />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/">
                <Globe aria-hidden />
                Public site
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => logout({ redirectTo: "/" })}>
              <LogOut aria-hidden />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

/** dashboard-01 sidebar for the signed-in portal. */
export default function PortalSidebar(props) {
  const pathname = usePathname();
  const { isStaff, isAdmin } = useAuth();
  const groups = GROUPS.filter((g) => (!g.staff || isStaff) && (!g.admin || isAdmin));

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="pt-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="h-14 rounded-sm bg-muted/70 ring-1 ring-border hover:bg-muted data-[state=open]:bg-muted" aria-label="Action For Disaster: switch to the public site or report">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-card shadow-xs ring-1 ring-border">
                    <LogoMark className="size-6" />
                  </span>
                  <span className="grid flex-1 text-left leading-tight">
                    <span className="truncate text-xs text-muted-foreground">Action For Disaster</span>
                    <span className="truncate text-sm font-semibold">{isStaff ? "Staff portal" : "My portal"}</span>
                  </span>
                  <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" aria-hidden />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width) min-w-56" align="start" sideOffset={4}>
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <Globe aria-hidden />
                    Public site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/alerts">
                    <Bell aria-hidden />
                    Alerts
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/report">
                    <MoveUpRight className="text-sev-warning" aria-hidden />
                    Report an incident
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group, i) => (
          <SidebarGroup key={group.label} className={i > 0 ? "border-t border-sidebar-border/80" : undefined}>
            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = pathname === item.url || pathname.startsWith(`${item.url}/`);
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className="h-9 rounded-sm text-muted-foreground hover:text-foreground data-[active=true]:bg-card data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-xs data-[active=true]:ring-1 data-[active=true]:ring-border"
                      >
                        <Link href={item.url} aria-current={active ? "page" : undefined}>
                          <item.icon aria-hidden />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="pb-3">
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
