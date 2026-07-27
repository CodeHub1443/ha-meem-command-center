import type { TooltipProps } from "recharts";

export const chartTheme = {
  grid: { stroke: "var(--hairline)", strokeDasharray: "3 3", vertical: false } as const,
  axis: {
    stroke: "var(--muted-foreground)",
    tick: { fill: "var(--muted-foreground)", fontSize: 11 },
    tickLine: false,
    axisLine: { stroke: "var(--hairline)" },
  } as const,
};

export function ChartTip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-hairline bg-popover px-3 py-2 shadow-[var(--shadow-panel)]">
      <div className="label-mono mb-1">{label}</div>
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center gap-2 text-xs">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground capitalize">{String(p.name)}</span>
          <span className="numeric ml-auto text-foreground">
            {typeof p.value === "number" ? p.value.toLocaleString() : String(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}
