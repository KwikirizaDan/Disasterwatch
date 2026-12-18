"use client";

import { useState } from "react";
import TimelineSlider from "@/features/maps/components/timeline/TimelineSlider";
import WorldMap from "@/features/maps/components/WorldMap";

/** Timeline slider + world map, sharing the selected year. */
export default function MapExplorer() {
  const [maxYear] = useState(() => new Date().getFullYear());
  const [year, setYear] = useState(maxYear);

  return (
    <>
      <TimelineSlider value={year} onChange={setYear} maxYear={maxYear} />
      <section id="map" aria-label="Disaster map" className="-mx-4 lg:-mx-6">
        <WorldMap year={year} isToday={year >= maxYear} />
      </section>
    </>
  );
}
