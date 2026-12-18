/**
 * Time-travel helpers (ARCHITECTURE.md §7): every query returns the latest value
 * "at or before" the selected time.
 */
import { indexForTime } from "@/lib/timeIndex";

export function snapshotAt(disaster, selectedTime) {
  return disaster.snapshots[indexForTime(disaster.snapshots, selectedTime)];
}

/** Latest figure row at or before `selectedTime`, plus the row from about a day earlier. */
export function figureAt(disaster, metric, selectedTime) {
  const rows = disaster.figures[metric] ?? [];
  const at = snapshotAt(disaster, selectedTime).at;
  const t = new Date(at).getTime();
  const visible = rows.filter((r) => new Date(r.at).getTime() <= t);
  const current = visible.at(-1) ?? null;
  if (!current) return { current: null, previous: null, history: [] };
  const dayBefore = new Date(current.at).getTime() - 86_400_000;
  const previous = [...visible].reverse().find((r) => new Date(r.at).getTime() <= dayBefore) ?? null;
  return { current, previous, history: visible };
}

/** Items (updates, media) dated at or before the selected time. */
export function filterToTime(items, disaster, selectedTime) {
  if (selectedTime === "live" || selectedTime == null) return items;
  const t = new Date(snapshotAt(disaster, selectedTime).at).getTime();
  return items.filter((i) => new Date(i.at).getTime() <= t);
}

/** Map clusters for the existing WorldMap component (features/maps). */
export function toClusters(disasters, layerFor) {
  return disasters
    .map((d) => ({
      id: d.id,
      layer: layerFor(d.hazard),
      region: d.title,
      coords: d.coords,
      years: [new Date(d.startedAt).getUTCFullYear()],
    }))
    .filter((c) => c.layer);
}
