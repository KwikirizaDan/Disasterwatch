import { Flame, Waves, Tornado, Sun, Thermometer, Droplets, Snowflake } from "lucide-react";

/** Map layer / disaster type definitions. Colour is shared by markers, icons and lists. */
export const LAYERS = [
  { id: "wildfires", label: "Wildfires", icon: Flame, color: "#ef4444" },
  { id: "floods", label: "Floods", icon: Waves, color: "#10b981" },
  { id: "hurricanes", label: "Hurricanes", icon: Tornado, color: "#3b82f6" },
  { id: "droughts", label: "Droughts", icon: Sun, color: "#eab308" },
  { id: "heatwaves", label: "Heatwaves", icon: Thermometer, color: "#f97316" },
  { id: "sea-level", label: "Sea Level Rise", icon: Droplets, color: "#06b6d4" },
  { id: "melting-ice", label: "Melting Ice", icon: Snowflake, color: "#8b5cf6" },
];

export const LAYER_BY_ID = Object.fromEntries(LAYERS.map((l) => [l.id, l]));
