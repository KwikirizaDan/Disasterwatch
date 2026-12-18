"use client";

import { useState } from "react";
import { Layers, X } from "lucide-react";
import { LAYERS } from "@/features/maps/data/layers";

function LayerSwitch({ checked, onChange, label, color }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={`Toggle ${label}`}
      onClick={onChange}
      className="relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ backgroundColor: checked ? color : "var(--map-switch-off)" }}
    >
      <span
        className="inline-block h-3 w-3 rounded-full bg-white shadow transition-transform"
        style={{ transform: `translateX(${checked ? 14 : 2}px)` }}
      />
    </button>
  );
}

/**
 * Floating panel of layer toggles; doubles as the map legend.
 * Always open from md up; on small screens it collapses behind a "Layers" button.
 */
export default function MapLayersPanel({ enabled, onToggle }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute left-3 top-3 z-[1000]">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="map-layers"
        className={`${open ? "hidden" : "flex"} items-center gap-1.5 rounded-md border bg-card/95 px-2.5 py-1.5 text-xs font-medium shadow-sm backdrop-blur md:hidden`}
      >
        <Layers className="h-3.5 w-3.5" />
        Layers
      </button>

      <div
        id="map-layers"
        className={`${open ? "block" : "hidden"} w-48 rounded-lg border bg-card/95 p-3 shadow-sm backdrop-blur md:block`}
      >
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wide">Map Layers</h3>
          <button
            type="button"
            aria-label="Close layers"
            onClick={() => setOpen(false)}
            className="rounded p-0.5 hover:bg-muted md:hidden"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <ul className="space-y-1.5">
          {LAYERS.map(({ id, label, icon: Icon, color }) => (
            <li key={id} className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2">
                <Icon className="h-3.5 w-3.5" style={{ color }} aria-hidden />
                {label}
              </span>
              <LayerSwitch checked={enabled[id]} label={label} color={color} onChange={() => onToggle(id)} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
