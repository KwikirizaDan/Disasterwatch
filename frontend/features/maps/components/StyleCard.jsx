import Link from "next/link";
import { ArrowRight, CloudRain, TriangleAlert, Map, Mountain, Satellite } from "lucide-react";
import { MAPBOX_TOKEN, STYLE_CATEGORIES, mapboxPreviewUrl } from "@/features/maps/lib/mapStyles";

export const CATEGORY_ICON = { weather: CloudRain, disaster: TriangleAlert, reference: Map, terrain: Mountain, imagery: Satellite };

/** Preview card for one map style, linking to its page. */
export default function StyleCard({ style }) {
  const Icon = CATEGORY_ICON[style.category] ?? CATEGORY_ICON.reference;
  const previewSrc = style.previewTile ?? mapboxPreviewUrl(style.mapboxStyle, style.preview);
  return (
    <Link
      href={`/maps/${style.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {style.previewTile || MAPBOX_TOKEN ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={previewSrc} alt={`${style.name} map preview`} width={600} height={320} loading="lazy" className="aspect-[15/8] w-full bg-muted object-cover" />
      ) : (
        <div className="flex aspect-[15/8] items-center justify-center bg-muted text-sm text-muted-foreground">Map preview</div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <Icon className="h-3.5 w-3.5" aria-hidden />
          {STYLE_CATEGORIES[style.category].label}
          {style.overlay && <span className="ml-auto normal-case tracking-normal">Live: {style.overlay.source}</span>}
        </span>
        <h3 className="text-base font-semibold">{style.name}</h3>
        <p className="text-sm text-muted-foreground">{style.summary}</p>
        <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-medium">
          Open map
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
