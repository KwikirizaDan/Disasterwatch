import PageShell from "@/components/layout/PageShell";
import ReportForm from "@/features/reports/components/ReportForm";

export const metadata = {
  title: "Report an incident | Action For Disaster",
  description: "Tell us what is happening where you are. No account needed.",
};

/** Public report flow (UI_SPEC.md §5): no sign-in required. */
export default function ReportPage() {
  return (
    <PageShell title="Report an incident" description="Tell us what is happening where you are. No account needed." width="narrow">
      <ReportForm />
    </PageShell>
  );
}
