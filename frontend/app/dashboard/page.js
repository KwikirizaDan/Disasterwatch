"use client";
import PortalShell from "@/components/portal/PortalShell";
import Overview from "@/features/dashboard/components/Overview";

export default function DashboardPage() {
  return (
    <PortalShell title="Dashboard">
      <Overview />
    </PortalShell>
  );
}
