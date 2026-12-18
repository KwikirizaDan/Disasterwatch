"use client";

import WorldMap from "@/features/maps/components/WorldMap";
import { HAZARD_BY_ID } from "@/lib/vocab";
import { toClusters } from "../lib/timeline";

/**
 * Map for disaster screens. Reuses the existing WorldMap (Leaflet / MapLibre) from features/maps,
 * which already provides radar pings with a reduced-motion fallback, layers, zoom and full screen.
 * Blast radius polygons need a geometry layer that WorldMap does not have yet (see report).
 */
export default function DisasterMap({ disasters, className }) {
  const clusters = toClusters(disasters, (hazard) => HAZARD_BY_ID[hazard]?.layer);
  return <WorldMap clusters={clusters} className={className} />;
}
