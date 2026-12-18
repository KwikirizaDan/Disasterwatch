/**
 * SAMPLE DATA for the doc-spec screens (UI_SPEC.md §3 and §4).
 *
 * These are fictional incidents used for layout and review only. They are not real events or
 * verified figures, and every screen that renders them shows <DemoDataNotice />.
 * Replace with `GET /v1/disasters`, `/snapshot?at=`, `/timeline`, `/figures?at=` and `/media`
 * (SPECS.md §4) when those endpoints exist.
 */

const H = 3_600_000;
const iso = (base, hours) => new Date(new Date(base).getTime() + hours * H).toISOString();

/**
 * Builds snapshots from a compact description.
 * `steps`: [hoursFromStart, label, severity, isKeyEvent, { metric: value }, verificationLevel]
 */
function buildDisaster({ start, steps, districts, sources, ...rest }) {
  const snapshots = steps.map(([h, label, severity, key, values, level]) => ({
    at: iso(start, h),
    label,
    severity,
    key,
    level,
    values,
  }));

  // Figures per metric: one row per snapshot where the metric has a value (append-only history).
  const metrics = new Set(snapshots.flatMap((s) => Object.keys(s.values)));
  const figures = {};
  for (const m of metrics) {
    figures[m] = snapshots
      .filter((s) => s.values[m] != null)
      .map((s) => ({
        at: s.at,
        value: s.values[m],
        level: m === "districts_affected" ? "confirmed" : s.level,
        source: sources[s.level],
        // Split the total across districts by fixed weights, for the breakdown sheet.
        districts: districts.map((d) => ({ name: d.name, value: Math.round(s.values[m] * d.weight) })),
      }));
  }
  return { ...rest, startedAt: snapshots[0].at, snapshots, figures, districts };
}

export const DISASTERS = [
  buildDisaster({
    id: "demo-1",
    slug: "bundibugyo-floods-demo",
    title: "Bundibugyo floods",
    hazard: "flood",
    status: "active",
    severity: "critical",
    place: "Bundibugyo, Uganda",
    coords: [30.06, 0.71],
    summary:
      "Heavy rain caused river flooding in low-lying parishes. Roads to two health centres are cut. Figures are being checked by district staff.",
    // Sample hazard conditions for the map stat bubbles. Real values come from the forecast and
    // river feeds (Open-Meteo, GloFAS) once the API exposes them per disaster.
    conditions: { rainfallMm24h: 48, riverLevel: "High" },
    start: "2026-12-14T06:00:00Z",
    districts: [
      { name: "Bundibugyo", weight: 0.62 },
      { name: "Ntoroko", weight: 0.28 },
      { name: "Kasese", weight: 0.1 },
    ],
    sources: {
      unverified: "Community reports",
      estimated: "AFD exposure estimate",
      confirmed: "Bundibugyo District Office",
    },
    steps: [
      [0, "First report received", "watch", true, { displaced: 40, districts_affected: 1 }, "unverified"],
      [8, "River level rising", "warning", false, { displaced: 220, houses_damaged: 30, districts_affected: 1 }, "unverified"],
      [18, "Alert issued", "warning", true, { displaced: 900, houses_damaged: 140, injured: 6, districts_affected: 2 }, "estimated"],
      [30, "Flooding spreads", "critical", false, { displaced: 2100, houses_damaged: 410, injured: 14, missing: 3, homeless: 600, districts_affected: 2 }, "estimated"],
      [44, "Peak water level", "critical", true, { displaced: 3400, houses_damaged: 720, injured: 21, missing: 5, deaths: 2, homeless: 1100, districts_affected: 3 }, "confirmed"],
      [62, "Response teams arrive", "critical", true, { displaced: 3650, houses_damaged: 760, injured: 24, missing: 4, deaths: 3, homeless: 1180, districts_affected: 3 }, "confirmed"],
      [86, "Water receding in town", "warning", false, { displaced: 3100, houses_damaged: 780, injured: 24, missing: 2, deaths: 3, homeless: 1150, districts_affected: 3 }, "confirmed"],
      [102, "Latest situation", "warning", false, { displaced: 2900, houses_damaged: 790, injured: 25, missing: 1, deaths: 3, homeless: 1120, districts_affected: 3 }, "confirmed"],
    ],
    updates: [
      { at: "2026-12-18T12:00:00Z", text: "Water level falling in Bundibugyo town. Two schools still used as shelters.", source: "Bundibugyo District Office", level: "confirmed" },
      { at: "2026-12-17T14:00:00Z", text: "Road to Ntoroko reopened for light vehicles.", source: "District task force", level: "confirmed" },
      { at: "2026-12-16T08:00:00Z", text: "Health and shelter teams arrived in the worst affected parishes.", source: "District task force", level: "confirmed" },
      { at: "2026-12-15T12:00:00Z", text: "Water entered homes near the trading centre.", source: "Community report", level: "unverified" },
    ],
    response: [
      { who: "District task force", what: "Coordination, shelter registration" },
      { who: "Health team", what: "Mobile clinic, water purification" },
      { who: "Local volunteers", what: "Boat transport to cut-off parishes" },
    ],
    media: [],
  }),
  buildDisaster({
    id: "demo-2",
    slug: "karamoja-dry-spell-demo",
    title: "Karamoja dry spell",
    hazard: "drought",
    status: "active",
    severity: "warning",
    place: "Moroto and Napak, Uganda",
    coords: [34.65, 2.53],
    summary: "Below-normal rainfall for a second season. Water points and pasture are under pressure.",
    start: "2026-12-10T06:00:00Z",
    districts: [
      { name: "Moroto", weight: 0.55 },
      { name: "Napak", weight: 0.45 },
    ],
    sources: {
      unverified: "Community reports",
      estimated: "AFD exposure estimate",
      confirmed: "Moroto District Office",
    },
    steps: [
      [0, "Rainfall deficit detected", "watch", true, { districts_affected: 1 }, "estimated"],
      [48, "Water points failing", "warning", true, { districts_affected: 2, displaced: 300 }, "estimated"],
      [120, "Latest situation", "warning", false, { districts_affected: 2, displaced: 650 }, "estimated"],
    ],
    updates: [
      { at: "2026-12-15T06:00:00Z", text: "Livestock moving to dry-season grazing earlier than usual.", source: "Moroto District Office", level: "confirmed" },
    ],
    response: [],
    media: [],
  }),
  buildDisaster({
    id: "demo-3",
    slug: "murchison-grass-fire-demo",
    title: "Murchison grassland fire",
    hazard: "fire",
    status: "contained",
    severity: "watch",
    place: "Nwoya, Uganda",
    coords: [31.8, 2.25],
    summary: "Satellite hotspots over grassland. Fire lines are holding.",
    start: "2026-12-16T10:00:00Z",
    districts: [{ name: "Nwoya", weight: 1 }],
    sources: {
      unverified: "Satellite hotspot",
      estimated: "AFD exposure estimate",
      confirmed: "Nwoya District Office",
    },
    steps: [
      [0, "Hotspots detected", "watch", true, { districts_affected: 1 }, "unverified"],
      [20, "Fire contained", "watch", true, { districts_affected: 1, houses_damaged: 4 }, "confirmed"],
    ],
    updates: [
      { at: "2026-12-17T06:00:00Z", text: "Fire lines holding. No new hotspots overnight.", source: "Nwoya District Office", level: "confirmed" },
    ],
    response: [{ who: "Park rangers", what: "Fire lines" }],
    media: [],
  }),
];

export const DISASTER_BY_SLUG = Object.fromEntries(DISASTERS.map((d) => [d.slug, d]));
export const DISASTER_BY_ID = Object.fromEntries(DISASTERS.map((d) => [d.id, d]));

/** Latest verified update across all disasters, for the live strip. */
export function latestVerifiedUpdate(disasters = DISASTERS) {
  const all = disasters.flatMap((d) => d.updates.filter((u) => u.level === "confirmed").map((u) => ({ ...u, disaster: d })));
  return all.sort((a, b) => new Date(b.at) - new Date(a.at))[0] ?? null;
}
