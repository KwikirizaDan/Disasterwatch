"use client";

import { useEffect, useState } from "react";
import GlobalHeader from "./GlobalHeader";

/** Scroll distance before the header docks into its glass bar. */
const DOCK_AT = 24;
/** Below this the header never hides, so it is always there near the top of the page. */
const HIDE_AFTER = 240;
/** Ignore scroll jitter smaller than this when deciding direction. */
const DIRECTION_SLOP = 6;

/**
 * The one site header: the entry page's GlobalHeader, sticky, with a skip link and a fixed gap
 * below it so every page starts the same distance under the header.
 *
 * On scroll it docks: the floating controls gather into one frosted bar and the tagline folds
 * away. Scrolling down hides the bar; scrolling up brings it back. Transitions ease in. With
 * reduced motion the bar docks without animating and never hides.
 *
 * `active` and `floating` are still accepted for existing callers and have no effect.
 */
export default function SiteHeader({ active, floating = false }) {
  const [docked, setDocked] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);

      setDocked(y > DOCK_AT);
      if (reduceMotion.matches || y < HIDE_AFTER) {
        setHidden(false);
      } else if (Math.abs(y - lastY) > DIRECTION_SLOP) {
        setHidden(y > lastY);
      }
      if (Math.abs(y - lastY) > DIRECTION_SLOP || y < HIDE_AFTER) lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    // Above Leaflet's controls (z-index 1000) so maps scroll under the header.
    <div className="pointer-events-none sticky top-0 z-[1100] px-2 pb-6 pt-2 md:px-4 md:pt-4">
      <a
        href="#main"
        className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow"
      >
        Skip to main content
      </a>
      <div
        data-docked={docked || undefined}
        className={`pointer-events-auto rounded-[1.75rem] border p-1.5 transition-[transform,background-color,border-color,box-shadow,opacity] duration-300 ease-in motion-reduce:transition-none ${
          docked
            ? "border-float-border bg-float/75 shadow-float backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-transparent shadow-none"
        } ${hidden ? "-translate-y-[calc(100%+2rem)] opacity-0" : "translate-y-0 opacity-100"}`}
      >
        <GlobalHeader framed compact={docked} />
      </div>
    </div>
  );
}
