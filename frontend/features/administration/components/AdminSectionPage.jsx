"use client";
import PortalShell from "@/components/portal/PortalShell";
import { STAFF_ROLES } from "@/features/auth/AuthContext";
import ResourcePanel from "./ResourcePanel";
import { SECTIONS, useSectionConfig } from "./sections";

const ADMIN_ONLY = ["admin"];

/** One staff section in the portal. The API checks the role again on every call. */
export default function AdminSectionPage({ section }) {
  const meta = SECTIONS[section];
  return (
    <PortalShell title={meta.title} allowedRoles={meta.admin ? ADMIN_ONLY : STAFF_ROLES}>
      <SectionBody section={section} />
    </PortalShell>
  );
}

/** Rendered only after the role check, so nothing is fetched for people who cannot see it. */
function SectionBody({ section }) {
  const config = useSectionConfig(section);
  return <ResourcePanel key={section} config={config} />;
}
