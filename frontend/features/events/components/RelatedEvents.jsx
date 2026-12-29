"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Panel from "@/components/dashboard/Panel";
import PingDot, { levelOf } from "@/components/dashboard/PingDot";
import { Skeleton } from "@/components/ui/skeleton";
import { apiQuery } from "@/lib/query";

const why = (r) =>
  r.same_district && r.same_hazard ? "Same district and hazard" : r.same_district ? "Same district" : "Same hazard";

/** Events linked to this one by place or hazard (Neo4j graph, PostgreSQL fallback). */
export default function RelatedEvents({ id }) {
  const related = useQuery({ queryKey: ["events", "related", id], queryFn: () => apiQuery(`/v1/events/${id}/related`) });
  const items = related.data?.items ?? [];

  return (
    <Panel title="Related events" info="Other public events in the same district or with the same hazard.">
      {related.isPending ? (
        <Skeleton className="h-20 w-full" />
      ) : related.isError ? (
        <p className="text-sm text-muted-foreground">Related events could not be loaded.</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No other events share this district or hazard.</p>
      ) : (
        <ul className="divide-y">
          {items.map((r) => (
            <li key={r.event.id}>
              <Link
                href={`/events/${r.event.id}`}
                className="flex items-center gap-3 py-2.5 text-sm hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
              >
                <PingDot severity={r.event.severity} status={r.event.status} size={8} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{r.event.title}</span>
                  <span className="block text-xs text-muted-foreground">
                    {why(r)} · {levelOf(r.event.severity).label}
                    {r.event.district?.name ? ` · ${r.event.district.name}` : ""}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
