"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VerificationChip } from "@/components/afd/StatusChips";
import TrendChart from "@/components/afd/TrendChart";
import { formatDateTime, formatNumber } from "@/lib/format";
import { VERIFICATION } from "@/lib/vocab";

/** FigureSheet (UI_SPEC.md §4): breakdown by district, chart over time, source list. */
export default function FigureSheet({ open, onOpenChange, label, figure, markerAt }) {
  const { current, history = [] } = figure ?? {};
  const sources = [...new Set(history.map((r) => r.source))];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{label}</DialogTitle>
          {current && (
            <DialogDescription>
              {formatNumber(current.value)} as of {formatDateTime(current.at)} UTC. {VERIFICATION[current.level]?.help}
            </DialogDescription>
          )}
        </DialogHeader>
        {current && (
          <div className="flex flex-col gap-5">
            <VerificationChip level={current.level} className="self-start" />
            <section aria-labelledby="fs-districts">
              <h3 id="fs-districts" className="mb-2 text-sm font-semibold">
                By district
              </h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th scope="col" className="py-1.5 font-medium">District</th>
                    <th scope="col" className="py-1.5 text-right font-medium">{label}</th>
                  </tr>
                </thead>
                <tbody>
                  {current.districts.map((d) => (
                    <tr key={d.name} className="border-b last:border-0">
                      <td className="py-1.5">{d.name}</td>
                      <td className="py-1.5 text-right">{formatNumber(d.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section aria-labelledby="fs-chart">
              <h3 id="fs-chart" className="mb-2 text-sm font-semibold">
                Over time
              </h3>
              <TrendChart points={history} markerAt={markerAt} label={label} />
            </section>
            <section aria-labelledby="fs-sources">
              <h3 id="fs-sources" className="mb-1 text-sm font-semibold">
                Sources
              </h3>
              <ul className="list-inside list-disc text-sm text-muted-foreground">
                {sources.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
