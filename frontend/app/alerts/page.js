import PageShell from "@/components/layout/PageShell";
import AlertsBoard from "@/features/alerts/components/AlertsBoard";

export const metadata = {
  title: "Alerts | Action For Disaster",
  description: "Active disaster alerts with reviewed photos from people on the ground.",
};

export default function AlertsPage() {
  return (
    <PageShell title="Alerts" description="Active events, newest first. Photos come from reports our reviewers have checked.">
      <AlertsBoard />
    </PageShell>
  );
}
