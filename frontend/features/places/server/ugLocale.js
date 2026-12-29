import "server-only";
import districts from "ug-locale/districts.json";
import counties from "ug-locale/counties.json";
import subcounties from "ug-locale/subcounties.json";
import parishes from "ug-locale/parishes.json";
import villages from "ug-locale/villages.json";

/**
 * Search over Uganda's administrative units from the `ug-locale` package: district, county,
 * sub-county, parish and village (about 84,000 names). Server-only, so the data never ships to
 * the browser. The index is built on first use and kept for the life of the server.
 */

export const LEVELS = ["district", "county", "subcounty", "parish", "village"];
const RANK = Object.fromEntries(LEVELS.map((l, i) => [l, i]));

const normalise = (s) => s.toUpperCase().replace(/\s+/g, " ").trim();

/** "BUKALASI CENTRAL" → "Bukalasi Central"; dotted abbreviations such as "T.C" stay as they are. */
export function titleCase(s) {
  return normalise(s)
    .split(" ")
    .map((w) => (w.includes(".") || /^[IVX]+$/.test(w) ? w : w.charAt(0) + w.slice(1).toLowerCase()))
    .join(" ")
    .replace(/(^|[\s(-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

let index = null;

function buildIndex() {
  const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
  const D = byId(districts);
  const C = byId(counties);
  const S = byId(subcounties);
  const P = byId(parishes);

  const entries = [];
  const add = (level, row, chain) =>
    entries.push({ id: `${level}-${row.id}`, level, key: normalise(row.name), name: titleCase(row.name), chain });

  for (const d of districts) add("district", d, {});
  for (const c of counties) add("county", c, { district: D.get(c.district)?.name });
  for (const s of subcounties) {
    const c = C.get(s.county);
    add("subcounty", s, { district: D.get(c?.district)?.name, county: c?.name });
  }
  for (const p of parishes) {
    const s = S.get(p.subcounty);
    const c = C.get(s?.county);
    add("parish", p, { district: D.get(c?.district)?.name, county: c?.name, subcounty: s?.name });
  }
  for (const v of villages) {
    const p = P.get(v.parish);
    const s = S.get(p?.subcounty);
    const c = C.get(s?.county);
    add("village", v, { district: D.get(c?.district)?.name, county: c?.name, subcounty: s?.name, parish: p?.name });
  }
  for (const e of entries) {
    for (const k of Object.keys(e.chain)) e.chain[k] = e.chain[k] ? titleCase(e.chain[k]) : undefined;
  }
  return entries;
}

/** How well `key` matches the query: 0 exact, 1 starts with it, 2 a word starts with it, 3 contains it. */
function matchScore(key, q) {
  if (key === q) return 0;
  if (key.startsWith(q)) return 1;
  if (key.includes(` ${q}`) || key.includes(`-${q}`)) return 2;
  if (key.includes(q)) return 3;
  return -1;
}

/**
 * Units whose name matches `query`, best matches first within each level, at most `perLevel`
 * per level, in the order district, county, sub-county, parish, village.
 */
export function searchUnits(query, perLevel = 5) {
  const q = normalise(query);
  if (q.length < 2) return [];
  index ??= buildIndex();

  const hits = [];
  for (const e of index) {
    const score = matchScore(e.key, q);
    if (score >= 0) hits.push({ e, score });
  }
  hits.sort((a, b) => RANK[a.e.level] - RANK[b.e.level] || a.score - b.score || a.e.key.length - b.e.key.length || a.e.key.localeCompare(b.e.key));

  const counts = {};
  const out = [];
  for (const { e } of hits) {
    counts[e.level] = (counts[e.level] ?? 0) + 1;
    if (counts[e.level] <= perLevel) out.push({ id: e.id, level: e.level, name: e.name, ...e.chain });
  }
  return out;
}
