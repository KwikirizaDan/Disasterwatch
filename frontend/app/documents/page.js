import PageShell from "@/components/layout/PageShell";
import { DocumentsBoard } from "@/features/demo/components/Boards";

export const metadata = {
  title: "Documents | Action For Disaster",
  description: "Situation reports, briefs, plans and after-action reviews.",
};

export default function Page() {
  return (
    <PageShell
      width="full"
      title="Documents"
      description="Situation reports, briefs, plans and after-action reviews."
    >
      <DocumentsBoard />
    </PageShell>
  );
}
