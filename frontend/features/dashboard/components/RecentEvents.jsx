import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Panel from "./Panel";
import { RECENT_EVENTS } from "@/features/dashboard/data";
import { LAYER_BY_ID } from "@/features/maps/data/layers";

export default function RecentEvents({ events = RECENT_EVENTS }) {
  return (
    <Panel
      title="Recent Events"
      action={
        <Link href="#disasters" className="text-xs text-muted-foreground hover:text-foreground">
          View All
        </Link>
      }
    >
      <ul className="divide-y">
        {events.map(({ id, layer, title, date, place }) => {
          const { icon: Icon, color } = LAYER_BY_ID[layer];
          return (
            <li key={id}>
              <Link
                href="#disasters"
                className="grid grid-cols-[1.25rem_1fr_auto] items-center gap-3 py-2.5 text-sm hover:bg-muted/50 sm:grid-cols-[1.25rem_1fr_5.75rem_7rem_1rem]"
              >
                <Icon className="h-4 w-4" style={{ color }} aria-hidden />
                <span className="truncate text-[13px] font-medium" title={title}>
                  {title}
                </span>
                <span className="hidden text-xs text-muted-foreground sm:block">{date}</span>
                <span className="hidden truncate text-xs text-muted-foreground sm:block">{place}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
