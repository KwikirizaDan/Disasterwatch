import PageShell from "@/components/layout/PageShell";
import { DisputesBoard } from "@/features/demo/components/Boards";

export const metadata = {
  title: "Disputed items | Action For Disaster",
  description:
    "Reports, readings and events someone has questioned, and what reviewers decided.",
};

export default function Page() {
  return (
    <PageShell
      width="full"
      title="Disputed items"
      description="Reports, readings and events someone has questioned, and what reviewers decided."
    >
      <DisputesBoard />
    </PageShell>
  );
}
