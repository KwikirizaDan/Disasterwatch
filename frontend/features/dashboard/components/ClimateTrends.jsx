import Panel from "./Panel";
import { TEMP_ANOMALY } from "@/features/dashboard/data";

const W = 320;
const H = 170;
const PAD = { l: 28, r: 16, t: 8, b: 22 };
const Y_MIN = -0.5;
const Y_MAX = 1.5;
const Y_TICKS = [-0.5, 0, 0.5, 1, 1.5];

export default function ClimateTrends({ data = TEMP_ANOMALY }) {
  const { firstYear, values, source } = data;
  const lastYear = firstYear + values.length - 1;
  const x = (i) => PAD.l + (i / (values.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * (H - PAD.t - PAD.b);
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const xTicks = [firstYear, 2005, 2010, 2015, 2020, lastYear];

  return (
    <Panel title="Climate Trends">
      <p className="mb-1 text-center text-xs font-medium">Global Temperature Anomaly (°C)</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Global temperature anomaly rising from ${values[0]}°C in ${firstYear} to ${values.at(-1)}°C in ${lastYear}`}
      >
        {Y_TICKS.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={t === 0 ? 1 : 0.5} />
            <text x={PAD.l - 5} y={y(t)} textAnchor="end" dominantBaseline="central" fontSize={9} className="fill-muted-foreground">
              {t}
            </text>
          </g>
        ))}
        {xTicks.map((yr) => (
          <text key={yr} x={x(yr - firstYear)} y={H - 6} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
            {yr}
          </text>
        ))}
        <polyline points={points} fill="none" stroke="var(--brand)" strokeWidth={1.75} strokeLinejoin="round" />
        {values.map((v, i) => (
          <circle key={i} cx={x(i)} cy={y(v)} r={2.2} fill="var(--brand)">
            <title>{`${firstYear + i}: ${v > 0 ? "+" : ""}${v.toFixed(2)}°C`}</title>
          </circle>
        ))}
      </svg>
      <p className="mt-1 text-[10px] text-muted-foreground">{source}</p>
    </Panel>
  );
}
