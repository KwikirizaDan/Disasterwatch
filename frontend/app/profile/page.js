"use client";
import PortalShell from "@/components/portal/PortalShell";
import ProfileSettings from "@/features/account/components/ProfileSettings";

export default function ProfilePage() {
  return (
    <PortalShell title="Profile">
      <div className="w-full max-w-4xl">
        <ProfileSettings />
      </div>
    </PortalShell>
  );
}
