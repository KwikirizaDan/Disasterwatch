import SiteHeader from "@/components/layout/SiteHeader";
import StyleCard from "@/features/maps/components/StyleCard";
import { MAP_STYLES, STYLE_CATEGORIES } from "@/features/maps/lib/mapStyles";

export const metadata = {
  title: "Maps | Action For Disaster",
  description: "Weather and disaster map styles: live radar, global rainfall, hazard terrain and satellite imagery.",
};

export default function MapsPage() {
  return (
    <>
      <SiteHeader active="Data & Maps" />
      <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-8 lg:px-6">
        <header className="max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight">Maps</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a map style. Weather maps show live rain data; disaster maps show the ground where events happen.
          </p>
        </header>

        {Object.entries(STYLE_CATEGORIES).map(([key, { label }]) => (
          <section key={key} aria-labelledby={`maps-${key}`}>
            <h2 id={`maps-${key}`} className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {label} maps
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {MAP_STYLES.filter((s) => s.category === key).map((style) => (
                <StyleCard key={style.id} style={style} />
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
