"use client";
import { useQuery } from "@tanstack/react-query";
import { CloudRain, TriangleAlert, Wind } from "lucide-react";
import Panel from "@/components/dashboard/Panel";
import { Skeleton } from "@/components/ui/skeleton";
import { apiQuery, withParams } from "@/lib/query";
import { cn } from "cn";

const SOURCE = { weatherapi: "WeatherAPI.com", "open-meteo": "Open-Meteo" };
const RISK = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
  low: "bg-muted text-muted-foreground",
  critical: "bg-destructive text-destructive-foreground",
};
const num = (v) => (v == null ? null : Number(v));
const dayName = (iso, i) =>
  i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { weekday: "long" });

/** The next few days of weather for an event's district, with the provider's warnings. */
export default function DistrictForecast({ districtId, districtName }) {
  const forecast = useQuery({
    queryKey: ["districts", "forecast", districtId],
    queryFn: () => apiQuery(withParams(`/v1/districts/${districtId}/forecast`, { days: 3 })),
    enabled: Boolean(districtId),
    staleTime: 15 * 60_000,
  });
  const items = forecast.data?.items ?? [];
  const alerts = items.flatMap((d) => d.forecast_data?.alerts ?? []);
  const sources = [...new Set(items.map((d) => SOURCE[d.source] ?? d.source))];

  return (
    <Panel
      title={`Weather in ${districtName ?? "this district"}`}
      info="Forecast for the district centre. The flood signal is a rough guide from rainfall, not a prediction of harm."
    >
      {forecast.isPending ? (
        <Skeleton className="h-28 w-full" />
      ) : forecast.isError ? (
        <p className="text-sm text-muted-foreground">The forecast could not be loaded. Try again later.</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No forecast yet for this district. Forecasts refresh every few hours.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {alerts.length > 0 && (
            <ul className="flex flex-col gap-1.5">
              {alerts.map((a, i) => (
                <li key={i} className="flex gap-2 rounded-sm border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
                  <span>
                    <span className="font-semibold">{a.event || a.headline}</span>
                    {a.severity && <span className="text-muted-foreground"> ({a.severity.toLowerCase()})</span>}
                    {a.expires && (
                      <span className="block text-xs text-muted-foreground">
                        Until {new Date(a.expires).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <ol className="grid gap-2 sm:grid-cols-3">
            {items.map((d, i) => (
              <li key={d.id} className="flex flex-col gap-1 rounded-sm border bg-card p-3 text-sm">
                <span className="font-semibold">{dayName(d.forecast_date, i)}</span>
                <span className="text-muted-foreground">{d.condition ?? "Mixed conditions"}</span>
                <span className="tabular-nums">
                  {num(d.temperature_max_c)?.toFixed(0) ?? "–"}° / {num(d.temperature_min_c)?.toFixed(0) ?? "–"}°
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <CloudRain className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                  {num(d.precipitation_mm)?.toFixed(1) ?? "0"} mm · {num(d.precipitation_probability)?.toFixed(0) ?? "0"}%
                </span>
                {num(d.wind_speed_kmh) != null && (
                  <span className="flex items-center gap-1.5 tabular-nums">
                    <Wind className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                    {num(d.wind_speed_kmh).toFixed(0)} km/h
                  </span>
                )}
                <span className={cn("mt-1 w-fit rounded-sm px-1.5 py-0.5 text-xs font-medium", RISK[d.severity] ?? RISK.low)}>
                  Flood signal: {d.severity}
                </span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground">Source: {sources.join(" and ")}.</p>
        </div>
      )}
    </Panel>
  );
}
