import PageShell from "@/components/layout/PageShell";
import { ActionPlanBoard } from "@/features/demo/components/Boards";

export const metadata = {
  title: "Action plan | Action For Disaster",
  description: "Response actions for live events, their owners and progress.",
};

export default function Page() {
  return (
    <PageShell
      width="full"
      title="Action plan"
      description="Response actions for live events, who owns them and how far along they are."
    >
      <ActionPlanBoard />
    </PageShell>
  );
}
