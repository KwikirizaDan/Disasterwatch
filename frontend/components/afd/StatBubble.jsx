/**
 * Circular frosted "stat bubble" floating over the map (visual reference: AFD-reference-images).
 * Text plus icon, never color alone. `sample` marks values that do not come from the API yet.
 */
export default function StatBubble({ icon: Icon, value, unit, label, sample = false, className = "", style }) {
  return (
    <div
      className={`glass glass-strong flex size-32 flex-col items-center justify-center gap-0.5 p-3 text-center ${className}`}
      style={{ borderRadius: "999px", ...style }}
    >
      {Icon && (
        <span className="mb-1 flex size-7 items-center justify-center rounded-full bg-card text-water" aria-hidden>
          <Icon className="h-4 w-4" strokeWidth={1.75} />
        </span>
      )}
      <p className="font-display text-2xl font-semibold leading-none tabular">
        {value}
        {unit && <span className="ml-0.5 text-sm font-medium">{unit}</span>}
      </p>
      <p className="text-xs leading-tight text-muted-foreground">{label}</p>
      {sample && <p className="text-[0.8125rem] leading-none text-muted-foreground">(sample)</p>}
    </div>
  );
}
