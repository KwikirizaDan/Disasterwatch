import PageShell from "@/components/layout/PageShell";
import ResearchBoard from "@/features/demo/components/ResearchBoard";

export const metadata = {
  title: "Research | Action For Disaster",
  description: "Studies, datasets and methods notes behind the risk maps.",
};

export default function Page() {
  return (
    <PageShell
      width="full"
      title="Research"
      description="Studies, datasets and methods notes behind the risk maps."
    >
      <ResearchBoard />
    </PageShell>
  );
}
