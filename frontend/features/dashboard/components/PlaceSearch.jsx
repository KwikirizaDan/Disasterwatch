"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Loader2, Search, X } from "lucide-react";
import { cn } from "cn";
import { MAPBOX_TOKEN } from "@/features/maps/lib/mapStyles";

/** Uganda's administrative levels, largest first: the order results are listed in. */
const LEVELS = [
  { id: "district", label: "Districts", one: "District" },
  { id: "county", label: "Counties", one: "County" },
  { id: "subcounty", label: "Sub-counties", one: "Sub-county" },
  { id: "parish", label: "Parishes", one: "Parish" },
  { id: "village", label: "Villages", one: "Village" },
];
const LEVEL = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
const UGANDA_BBOX = "29.5,-1.5,35.1,4.3";

/** The units above a result, largest first: Bududa › Lutseshe County › Bukalasi › Bukalasi. */
const chainOf = (item) => [item.district, item.county, item.subcounty, item.parish].filter(Boolean);

/** Names as maps know them: without "Town Council", "T.C", "County" and similar endings. */
const mapName = (name) => name.replace(/\s+(Town Council|T\.?C\.?|County|Ward|Division|Municipality)$/i, "").trim();

/** Matching units from our own route (`ug-locale` data on the server); nothing leaves the site. */
async function searchUnits(q, signal) {
  const res = await fetch(`/api/places?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) throw new Error("Place search is not available right now.");
  return (await res.json()).items;
}

/** A place in Uganda on OpenStreetMap (Photon), preferring one inside `district`. */
async function photonFind(name, district) {
  const params = new URLSearchParams({ q: mapName(name), limit: "10", lang: "en", bbox: UGANDA_BBOX });
  const res = await fetch(`https://photon.komoot.io/api/?${params}`);
  if (!res.ok) return null;
  const features = ((await res.json()).features ?? []).filter(
    (f) => f.properties.countrycode === "UG" && ["place", "boundary"].includes(f.properties.osm_key),
  );
  const d = district?.toLowerCase();
  const inDistrict = (f) => [f.properties.state, f.properties.county, f.properties.district, f.properties.city].some((v) => v?.toLowerCase().includes(d));
  const hit = d ? features.find(inDistrict) : features[0];
  if (!hit) return null;
  const [lon, lat] = hit.geometry.coordinates;
  const e = hit.properties.extent; // [minLon, maxLat, maxLon, minLat]
  return { lat, lon, bbox: e ? [e[0], e[3], e[2], e[1]] : null };
}

/** A district's outline box from Mapbox, which knows Uganda's districts well. */
async function mapboxDistrict(name) {
  if (!MAPBOX_TOKEN) return null;
  const params = new URLSearchParams({ q: name, country: "ug", types: "region,district", limit: "1", access_token: MAPBOX_TOKEN });
  const res = await fetch(`https://api.mapbox.com/search/geocode/v6/forward?${params}`);
  if (!res.ok) return null;
  const f = (await res.json()).features?.[0];
  if (!f) return null;
  return { lat: f.properties.coordinates.latitude, lon: f.properties.coordinates.longitude, bbox: f.properties.bbox ?? null };
}

/**
 * Finds a unit on the map. Only its name and district are sent to the map services. Villages
 * and parishes that are not mapped fall back to the unit above (parish, then sub-county, then
 * district), and the result says which one was found.
 */
async function locate(item) {
  const tries = [
    { name: item.name, level: item.level },
    item.parish && { name: item.parish, level: "parish" },
    item.subcounty && { name: item.subcounty, level: "subcounty" },
  ].filter((t) => t && t.level !== "district" && t.level !== "county");
  for (const t of tries) {
    const found = await photonFind(t.name, item.district).catch(() => null);
    if (found) return { ...found, foundName: t.name, foundLevel: t.level };
  }
  const district = item.level === "district" ? item.name : item.district;
  const found = (await mapboxDistrict(district).catch(() => null)) ?? (await photonFind(`${district} District`).catch(() => null));
  return found ? { ...found, foundName: district, foundLevel: "district" } : null;
}

/** Waits until typing pauses so each keystroke does not send a request. */
function useDebounced(value, ms = 200) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

/**
 * Search for any district, county, sub-county, parish or village in Uganda, listed in that order
 * with the units above each one. An ARIA combobox: arrow keys move through the list, Enter picks,
 * Escape closes. `onSelect` gets { id, name, kind, context, lat, lon, bbox, approx }; `onClear` removes it.
 */
export default function PlaceSearch({ onSelect, onClear, selected, className }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState("");
  const listId = useId();
  const rootRef = useRef(null);
  const term = useDebounced(text.trim());

  const results = useQuery({
    queryKey: ["ug-units", term.toLowerCase()],
    queryFn: ({ signal }) => searchUnits(term, signal),
    enabled: term.length >= 2,
    staleTime: Infinity,
  });
  const items = term.length >= 2 ? (results.data ?? []) : [];
  const showList = open && term.length >= 2;

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const choose = async (item) => {
    setText(item.name);
    setOpen(false);
    setActive(-1);
    setNote("");
    setLocating(true);
    const found = await locate(item);
    setLocating(false);
    const kind = LEVEL[item.level].one;
    if (!found) {
      setNote(`${item.name} (${kind.toLowerCase()}) is not on the map yet.`);
      return;
    }
    if (found.foundLevel !== item.level) {
      setNote(`${item.name} is not on the map yet, so this shows ${found.foundName} ${LEVEL[found.foundLevel].one.toLowerCase()}, which contains it.`);
    }
    onSelect({ id: item.id, name: item.name, kind, context: chainOf(item).join(" › "), lat: found.lat, lon: found.lon, bbox: found.bbox, approx: found.foundLevel !== item.level });
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (items.length ? (i + 1) % items.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (items.length ? (i - 1 + items.length) % items.length : -1));
    } else if (e.key === "Enter") {
      const pick = items[active] ?? items[0];
      if (pick) {
        e.preventDefault();
        choose(pick);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  const clear = () => {
    setText("");
    setActive(-1);
    setNote("");
    onClear();
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search a district, county, sub-county, parish or village
      </label>
      <div className="surface-float flex h-11 items-center gap-2 rounded-sm px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 && items[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          placeholder="Search a district, sub-county, parish or village"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {(results.isFetching || locating) && <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" aria-hidden />}
        {(text || selected) && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear search"
            className="flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      {showList && (
        <div className="surface-float absolute inset-x-0 top-[calc(100%+0.375rem)] z-[700] overflow-hidden rounded-sm">
          <ul id={listId} role="listbox" aria-label="Places in Uganda" className="max-h-[min(26rem,60vh)] overflow-y-auto p-1">
            {items.map((item, i) => {
              const chain = chainOf(item);
              const firstOfLevel = i === 0 || items[i - 1].level !== item.level;
              return (
                <Fragment key={item.id}>
                  {firstOfLevel && (
                    <li role="presentation" className="px-2.5 pt-2.5 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {LEVEL[item.level].label}
                    </li>
                  )}
                  <li
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    aria-label={`${item.name}, ${LEVEL[item.level].one}${chain.length ? `, in ${chain.join(", ")}` : ""}`}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => choose(item)}
                    onPointerMove={() => setActive(i)}
                    className={cn("cursor-pointer rounded-sm px-2.5 py-1.5", i === active && "bg-muted")}
                  >
                    <span className="block truncate text-sm font-medium text-foreground">{item.name}</span>
                    {chain.length > 0 && (
                      <span className="flex flex-wrap items-center gap-x-0.5 text-xs text-muted-foreground">
                        {chain.map((c, j) => (
                          <Fragment key={j}>
                            {j > 0 && <ChevronRight className="size-3 shrink-0" aria-hidden />}
                            <span>{c}</span>
                          </Fragment>
                        ))}
                      </span>
                    )}
                  </li>
                </Fragment>
              );
            })}
          </ul>
          {!results.isFetching && !results.isError && items.length === 0 && (
            <p className="px-3 py-3 text-sm text-muted-foreground">No district, county, sub-county, parish or village matches “{term}”. Check the spelling.</p>
          )}
          {results.isError && <p className="px-3 py-3 text-sm text-muted-foreground">{results.error.message} Try again in a moment.</p>}
        </div>
      )}
      {note && !showList && <p className="glass glass-strong mt-2 px-3 py-2 text-[0.8125rem] text-muted-foreground">{note}</p>}
      <p className="sr-only" aria-live="polite">
        {showList && !results.isFetching ? `${items.length} places found` : locating ? "Finding it on the map" : note}
      </p>
    </div>
  );
}
