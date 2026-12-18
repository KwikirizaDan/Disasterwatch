import Panel from "./Panel";
import { STATS } from "@/features/dashboard/data";

export default function AtAGlance({ stats = STATS }) {
  return (
    <Panel title="At a Glance">
      <ul className="flex flex-1 flex-col justify-between gap-3">
        {stats.map(({ icon: Icon, value, label, color }) => (
          <li key={label} className="grid grid-cols-[2.5rem_5rem_1fr] items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${color}1a`, color }}
            >
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-xl font-semibold">{value}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
