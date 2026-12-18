"use client";

import { WifiOff } from "lucide-react";
import { useOnline } from "@/lib/useNow";

/** Offline banner (UI_SPEC.md §3 states, §10 copy). Renders nothing while online. */
export default function ConnectionStatus() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-ink px-4 py-2 text-sm text-white">
      <WifiOff className="h-4 w-4" aria-hidden />
      You are offline. Showing last saved data. You can still send a report. It will go out when you reconnect.
    </div>
  );
}
