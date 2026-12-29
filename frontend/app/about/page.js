import PageShell from "@/components/layout/PageShell";
import AboutPage from "@/features/demo/components/AboutPage";

export const metadata = {
  title: "About us | Action For Disaster",
  description:
    "Who we are, how a report becomes an alert, and what we hold ourselves to.",
};

export default function Page() {
  return (
    <PageShell width="full">
      <AboutPage />
    </PageShell>
  );
}
