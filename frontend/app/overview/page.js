import SiteHeader from "@/components/layout/SiteHeader";
import MapExplorer from "@/features/dashboard/components/MapExplorer";
import AtAGlance from "@/features/dashboard/components/AtAGlance";
import RecentEvents from "@/features/dashboard/components/RecentEvents";
import ClimateTrends from "@/features/dashboard/components/ClimateTrends";
import Partners from "@/features/dashboard/components/Partners";

export default function Home() {
  return (
    <>
      <SiteHeader active="Overview" />
      <main id="main" className="flex w-full flex-col gap-4 px-4 pb-10 lg:px-6">
        <MapExplorer />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1.6fr_1fr]">
          <AtAGlance />
          <RecentEvents />
          <ClimateTrends />
        </div>
        <Partners />
      </main>
    </>
  );
}
