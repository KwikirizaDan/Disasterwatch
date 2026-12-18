/**
 * Placeholder data for the home dashboard (mirrors the UI reference).
 * Replace each export with data from the Flask API when the endpoints exist.
 */
import {
  Home,
  Tornado,
  SunMedium,
  Map,
  Lightbulb,
  Info,
  Send,
  Thermometer,
  TriangleAlert,
  Users,
  CircleDollarSign,
  HeartHandshake,
  Satellite,
  Anchor,
  BarChart3,
  LifeBuoy,
  Leaf,
  Wind,
} from "lucide-react";

export const NAV_ITEMS = [
  { label: "Overview", href: "/", icon: Home },
  { label: "Disasters", href: "#disasters", icon: Tornado },
  { label: "Climate Issues", href: "#climate-issues", icon: SunMedium },
  { label: "Data & Maps", href: "/maps", icon: Map },
  { label: "Solutions", href: "#solutions", icon: Lightbulb },
  { label: "About Us", href: "#about", icon: Info },
  { label: "Contact", href: "#contact", icon: Send },
];

/* ---------- Timeline slider ---------- */

export const TIMELINE_START = 2000;
export const TIMELINE_LABELS = [2000, 2005, 2010, 2015, 2020];

/* ---------- Map clusters ---------- */

// Spread `count` placeholder event years evenly between `from` and 2024.
const spreadYears = (count, from) =>
  Array.from({ length: count }, (_, i) => Math.round(from + ((i + 1) * (2024 - from)) / count));

/** Each cluster lists the year of every event in it; the slider filters on these. */
export const CLUSTERS = [
  { id: "na-west", layer: "wildfires", region: "Western North America", coords: [-115, 52], years: spreadYears(12, 2003) },
  { id: "us-gulf", layer: "hurricanes", region: "Gulf of Mexico", coords: [-85, 29], years: spreadYears(8, 2000) },
  { id: "brazil", layer: "droughts", region: "Brazil", coords: [-52, -10], years: spreadYears(6, 2010) },
  { id: "c-africa", layer: "heatwaves", region: "Central Africa", coords: [22, 3], years: spreadYears(7, 2012) },
  { id: "russia", layer: "melting-ice", region: "Northern Russia", coords: [50, 60], years: spreadYears(5, 2007) },
  { id: "s-asia", layer: "floods", region: "South & East Asia", coords: [100, 28], years: spreadYears(14, 2000) },
  { id: "pacific", layer: "sea-level", region: "Pacific Islands", coords: [150, -22], years: spreadYears(4, 2015) },
];

/* ---------- Cards ---------- */

export const STATS = [
  { icon: Thermometer, value: "1.2°C", label: "Global Temp Rise", color: "#15803d" },
  { icon: TriangleAlert, value: "36", label: "Active Disasters", color: "#15803d" },
  { icon: Users, value: "7.8M", label: "People Affected", color: "#ca8a04" },
  { icon: CircleDollarSign, value: "$120B", label: "Economic Loss", color: "#2563eb" },
];

/** `layer` links each event to its icon and colour in LAYERS. */
export const RECENT_EVENTS = [
  { id: 1, layer: "floods", title: "Severe Flooding in Bangladesh", date: "May 18, 2024", place: "Bangladesh" },
  { id: 2, layer: "heatwaves", title: "Intense Heatwave in South Asia", date: "May 15, 2024", place: "India, Pakistan" },
  { id: 3, layer: "wildfires", title: "Wildfires in Canada", date: "May 10, 2024", place: "Alberta, Canada" },
  { id: 4, layer: "hurricanes", title: "Cyclone Mocha Updates", date: "May 05, 2024", place: "Bay of Bengal" },
];

/** Approximate annual global temperature anomaly (°C vs 1951–1980), NASA GISTEMP. */
export const TEMP_ANOMALY = {
  firstYear: 2000,
  values: [
    0.4, 0.54, 0.63, 0.62, 0.53, 0.68, 0.64, 0.66, 0.54, 0.65, 0.72, 0.61, 0.65, 0.68, 0.75, 0.9,
    1.01, 0.92, 0.85, 0.98, 1.01, 0.85, 0.89, 1.17, 1.28,
  ],
  source: "Source: NASA GISTEMP, vs 1951–1980 baseline (approx.)",
};

/** Demo partners (fictional organisations). Set `logo` to an image URL to use a real logo instead. */
export const PARTNERS = [
  { id: "gra", name: "Global Relief Alliance", short: "GRA", icon: HeartHandshake, color: "#e11d48", logo: null },
  { id: "terrasense", name: "TerraSense Labs", short: "TerraSense", icon: Satellite, color: "#2563eb", logo: null },
  { id: "oceanwatch", name: "OceanWatch Institute", short: "OceanWatch", icon: Anchor, color: "#0891b2", logo: null },
  { id: "climadata", name: "ClimaData Co.", short: "ClimaData", icon: BarChart3, color: "#7c3aed", logo: null },
  { id: "aidbridge", name: "AidBridge Foundation", short: "AidBridge", icon: LifeBuoy, color: "#ea580c", logo: null },
  { id: "greenroots", name: "GreenRoots Network", short: "GreenRoots", icon: Leaf, color: "#16a34a", logo: null },
  { id: "northwind", name: "Northwind Research", short: "Northwind", icon: Wind, color: "#475569", logo: null },
];
