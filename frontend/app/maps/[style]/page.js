import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import SiteHeader from "@/components/layout/SiteHeader";
import WorldMap from "@/features/maps/components/WorldMap";
import { CATEGORY_ICON } from "@/features/maps/components/StyleCard";
import { MAP_STYLES, MAP_STYLE_BY_ID, STYLE_CATEGORIES } from "@/features/maps/lib/mapStyles";

/** One static page per style: /maps/storm-radar, /maps/global-rainfall, ... */
export function generateStaticParams() {
  return MAP_STYLES.map((s) => ({ style: s.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const style = MAP_STYLE_BY_ID[(await params).style];
  if (!style) return {};
  return { title: `${style.name} map | Action For Disaster`, description: style.summary };
}

export default async function MapStylePage({ params }) {
  const style = MAP_STYLE_BY_ID[(await params).style];
  if (!style) notFound();
  const Icon = CATEGORY_ICON[style.category];

  return (
    <>
      <SiteHeader active="Data & Maps" />
      <main id="main" className="flex w-full flex-col gap-4 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-3 px-4 pt-6 lg:px-6">
          <div>
            <Link
              href="/maps"
              className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              All maps
            </Link>
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {STYLE_CATEGORIES[style.category].label} map
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">{style.name}</h1>
          </div>

          {/* Style switcher */}
          <nav aria-label="Map styles" className="flex flex-wrap gap-1.5">
            {MAP_STYLES.map((s) => (
              <Link
                key={s.id}
                href={`/maps/${s.id}`}
                aria-current={s.id === style.id ? "page" : undefined}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  s.id === style.id ? "bg-foreground text-background" : "bg-card hover:bg-muted"
                }`}
              >
                {s.name}
              </Link>
            ))}
          </nav>
        </div>

        <WorldMap styleId={style.id} className="h-[360px] sm:h-[clamp(420px,72vh,820px)]" />

        <section className="grid gap-6 px-4 md:grid-cols-[2fr_1fr] lg:px-6">
          <div>
            <h2 className="text-sm font-semibold">About this map</h2>
            <p className="mt-1 text-sm text-muted-foreground">{style.description}</p>
            <h3 className="mt-4 text-sm font-semibold">Best for</h3>
            <ul className="mt-1 list-inside list-disc text-sm text-muted-foreground">
              {style.useFor.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>

          {style.overlay && (
            <div className="rounded-lg border bg-card p-4">
              <h2 className="text-sm font-semibold">{style.overlay.label}</h2>
              <p className="text-xs text-muted-foreground">Live data from {style.overlay.source}</p>
              <ul className="mt-3 flex flex-col gap-1.5">
                {style.overlay.legend.map(({ label, color }) => (
                  <li key={label} className="flex items-center gap-2 text-xs">
                    <span className="h-3 w-6 rounded-sm" style={{ backgroundColor: color }} aria-hidden />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
