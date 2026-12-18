import { X } from "lucide-react";
import { LAYER_BY_ID } from "@/features/maps/data/layers";

/** Small card describing the selected cluster. */
export default function ClusterDetail({ cluster, year, isToday, onClose }) {
  const { label, color } = LAYER_BY_ID[cluster.layer];
  return (
    <div className="absolute bottom-8 left-3 z-[1000] w-60 rounded-lg border bg-card p-3 text-sm shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color }}>
            {label}
          </p>
          <p className="font-medium">{cluster.region}</p>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="rounded p-0.5 hover:bg-muted">
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1 text-muted-foreground">
        {cluster.count} events recorded {isToday ? "to date" : `up to ${year}`}
      </p>
    </div>
  );
}
