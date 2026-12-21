"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Layers, LocateFixed, Minus, Plus } from "lucide-react";
import GlobalHeader from "@/components/layout/GlobalHeader";
import { RISK_CENTER } from "../lib/riskArea";

const RiskMap = dynamic(() => import("./RiskMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-muted" aria-hidden />,
});

/** Floating control surface: the surface-float utility in app/globals.css. */
const FLOAT = "surface-float";

function IconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${FLOAT}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Home page (/): a full-screen flood risk map with the global header floating over it. */
export default function RiskDashboard() {
  const [map, setMap] = useState(null);

  return (
    <div className="relative flex min-h-dvh flex-col gap-3 p-3 md:block md:h-dvh md:overflow-hidden md:p-0">
      <h1 className="sr-only">Action For Disaster: live flood risk</h1>

      {/* Map: full-bleed background on desktop, a tall block on phones. */}
      <div className="relative h-[70vh] overflow-hidden rounded-[var(--radius-panel)] md:absolute md:inset-0 md:h-auto md:rounded-none">
        <RiskMap onReady={setMap} />
      </div>

      <div className="md:absolute md:inset-x-4 md:top-4 md:z-[500]">
        <GlobalHeader />
      </div>

      {/* Severity legend, bottom-left over the map. */}
      <div className="glass glass-strong w-56 p-3 md:absolute md:bottom-4 md:left-4 md:z-[500]">
        <div className="flex justify-between text-[0.8125rem] font-medium">
          <span>Low</span>
          <span>High</span>
        </div>
        <div className="mt-1 h-2.5 rounded-full" style={{ background: "linear-gradient(90deg,#7fb069,#e3b505,#e8710a,#c8261b)" }} aria-hidden />
        <p className="mt-1.5 text-[0.8125rem] text-muted-foreground">Flood risk index · sample data</p>
      </div>

      {/* Map controls, bottom-right. */}
      <div className="absolute right-6 top-[62vh] z-[500] hidden flex-col gap-2 md:right-4 md:top-auto md:bottom-4 md:flex">
        <Link href="/maps" aria-label="Map layers" title="Map layers" className={`flex size-11 items-center justify-center rounded-full text-foreground hover:bg-muted ${FLOAT}`}>
          <Layers className="h-4 w-4" aria-hidden />
        </Link>
        <IconButton label="Back to Kampala" onClick={() => map?.setView(RISK_CENTER, 12)}>
          <LocateFixed className="h-4 w-4" aria-hidden />
        </IconButton>
        <IconButton label="Zoom in" onClick={() => map?.zoomIn()}>
          <Plus className="h-4 w-4" aria-hidden />
        </IconButton>
        <IconButton label="Zoom out" onClick={() => map?.zoomOut()}>
          <Minus className="h-4 w-4" aria-hidden />
        </IconButton>
      </div>
    </div>
  );
}
