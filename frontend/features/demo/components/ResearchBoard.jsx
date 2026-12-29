"use client";
import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Database,
  FlaskConical,
  Ruler,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import DemoDataNotice from "@/components/afd/DemoDataNotice";
import SplitBarChart from "@/components/charts/SplitBarChart";
import KpiCard, { KpiGrid } from "@/components/dashboard/KpiCard";
import Panel, { LABEL } from "@/components/dashboard/Panel";
import { RAINFALL_ANOMALY, RESEARCH } from "../data";

const KINDS = [
  {
    kind: "Study",
    plural: "Studies",
    icon: FlaskConical,
    info: "Questions we asked and what the evidence says.",
  },
  {
    kind: "Dataset",
    plural: "Datasets",
    icon: Database,
    info: "Data partners can download and reuse.",
  },
  {
    kind: "Methods note",
    plural: "Methods notes",
    icon: Ruler,
    info: "How a number on the site is worked out, and its limits.",
  },
];
const ICON = Object.fromEntries(KINDS.map((k) => [k.kind, k.icon]));
const monthText = (ym) =>
  new Date(`${ym}-01T00:00:00`).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

/** Research behind the risk maps: studies, datasets and methods notes (demo), and a rainfall chart. */
export default function ResearchBoard() {
  const [kind, setKind] = useState(null);
  const shown = kind ? RESEARCH.filter((r) => r.kind === kind) : RESEARCH;
  const wettest = RAINFALL_ANOMALY.reduce((a, b) =>
    b.total - b.part > a.total - a.part ? b : a,
  );

  return (
    <div className="@container/main flex flex-col gap-4 md:gap-5">
      <DemoDataNotice />
      <KpiGrid label="Research at a glance">
        <KpiCard
          label="All outputs"
          value={RESEARCH.length}
          info="Everything published here."
          active={!kind}
          footnote={!kind ? "Showing below" : "Select to show all"}
          onSelect={() => setKind(null)}
        />
        {KINDS.map((k) => (
          <KpiCard
            key={k.kind}
            label={k.plural}
            value={RESEARCH.filter((r) => r.kind === k.kind).length}
            info={k.info}
            active={kind === k.kind}
            footnote={kind === k.kind ? "Showing below" : "Select to filter"}
            onSelect={() => setKind(k.kind)}
          />
        ))}
      </KpiGrid>

      <div className="grid gap-3 @4xl/main:grid-cols-[1fr_2fr]">
        <Panel
          title="Rainfall against normal"
          info="Average monthly rainfall across flood-prone districts, against the 30-year normal for the same month (demo)."
        >
          <p className="text-sm text-muted-foreground">
            Wettest month against normal
          </p>
          <p className="mb-3 font-mono text-2xl font-semibold tracking-tight tabular-nums">
            {wettest.name}{" "}
            <span className="text-base text-muted-foreground">
              +{wettest.total - wettest.part} mm
            </span>
          </p>
          <SplitBarChart
            rows={RAINFALL_ANOMALY}
            sort={false}
            height={220}
            totalLabel="Rainfall (mm)"
            partLabel="30-year normal (mm)"
            label="Monthly rainfall against the 30-year normal, July to December (demo)"
            description={RAINFALL_ANOMALY.map(
              (r) => `${r.name}: ${r.total} mm against ${r.part} mm normal`,
            ).join("; ")}
          />
          <ul
            className="afd-chart mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground"
            aria-label="Legend"
          >
            <li className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[2px] bg-[var(--afd-dot-rest)]"
                aria-hidden
              />
              Above normal
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[2px] bg-[var(--afd-dot-strong)]"
                aria-hidden
              />
              30-year normal
            </li>
          </ul>
        </Panel>

        <ul
          className="grid content-start gap-3 @2xl/main:grid-cols-2"
          aria-label="Research outputs"
        >
          {shown.map((r) => {
            const Icon = ICON[r.kind] ?? BookOpen;
            return (
              <li key={r.id} className="flex">
                <Panel
                  className="flex-1"
                  bodyClassName="flex h-full flex-col gap-2"
                >
                  <span
                    className={cn(
                      LABEL,
                      "inline-flex items-center gap-1.5 text-primary",
                    )}
                  >
                    <Icon className="size-3.5" aria-hidden />
                    {r.kind} · {r.topic}
                  </span>
                  <h2 className="text-base leading-snug font-semibold">
                    {r.title}
                  </h2>
                  <p className="text-sm text-muted-foreground">{r.summary}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5" aria-hidden />
                      {monthText(r.date)} · {r.readTime}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast.info(
                          "Demo output: the full text arrives with the research library.",
                        )
                      }
                    >
                      {r.kind === "Dataset" ? "Get the data" : "Read"}
                    </Button>
                  </div>
                </Panel>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
