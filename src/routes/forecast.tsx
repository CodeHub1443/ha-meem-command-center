import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Area, ComposedChart, CartesianGrid, Line as RLine, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Sparkles } from "lucide-react";
import { HOURLY_FORECAST, MISSION, fmt } from "@/lib/hameem-data";
import { Metric, SectionHeader } from "@/components/hameem/primitives";
import { chartTheme, ChartTip } from "@/components/hameem/chart-theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/forecast")({
  head: () => ({
    meta: [
      { title: "Hourly Output Forecast — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Hour-by-hour predicted versus planned output for Ha-Meem Group with confidence bands, deviation alerts and end-of-day projection.",
      },
      { property: "og:title", content: "Hourly Output Forecast — Ha-Meem OS" },
      { property: "og:description", content: "See the shift end before it happens." },
    ],
  }),
  component: ForecastPage,
});

function ForecastPage() {
  const [hour, setHour] = useState(HOURLY_FORECAST[6].hour);
  const selected = HOURLY_FORECAST.find((h) => h.hour === hour)!;

  const totals = useMemo(() => {
    const plan = HOURLY_FORECAST.reduce((s, h) => s + h.plan, 0);
    const pred = HOURLY_FORECAST.reduce((s, h) => s + h.predicted, 0);
    const done = HOURLY_FORECAST.reduce((s, h) => s + (h.actual ?? 0), 0);
    return { plan, pred, done };
  }, []);

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Produced So Far" value={fmt(totals.done)} sub="pcs since 08:00" tone="ok" />
        <Metric label="Predicted EOD" value={fmt(totals.pred)} sub={`plan ${fmt(totals.plan)} pcs`} tone="ai" />
        <Metric label="Gap to Plan" value={fmt(totals.pred - totals.plan)} sub="pcs at current trajectory" tone="warn" />
        <Metric label="Model Confidence" value={`${MISSION.confidence}%`} sub="declines with horizon" tone="ai" />
      </div>

      <div className="panel p-4">
        <SectionHeader
          eyebrow="Forecast"
          title="Predicted vs planned output by hour"
          description="Solid line is actual, dashed is the AI prediction. Click a bar in the timeline below to inspect an hour."
        />
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart data={HOURLY_FORECAST}>
            <defs>
              <linearGradient id="predFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid {...chartTheme.grid} />
            <XAxis dataKey="hour" {...chartTheme.axis} />
            <YAxis {...chartTheme.axis} domain={[6000, 9500]} />
            <Tooltip content={<ChartTip />} />
            <ReferenceLine x={selected.hour} stroke="var(--chart-5)" strokeDasharray="4 4" />
            <Area type="monotone" dataKey="predicted" stroke="var(--chart-1)" strokeDasharray="5 4" strokeWidth={2} fill="url(#predFill)" />
            <RLine type="monotone" dataKey="plan" stroke="var(--muted-foreground)" strokeWidth={1.5} dot={false} />
            <RLine type="monotone" dataKey="actual" stroke="var(--signal-ok)" strokeWidth={2.5} dot={false} connectNulls={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <SectionHeader eyebrow="Timeline" title="Hour inspector" description="Deviation is coloured red where predicted output falls short of plan." />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-8">
        {HOURLY_FORECAST.map((h) => {
          const short = h.deviation < -100;
          return (
            <button
              key={h.hour}
              onClick={() => setHour(h.hour)}
              className={cn(
                "panel panel-hover p-3 text-left",
                hour === h.hour && "border-primary/50 bg-primary/5",
              )}
            >
              <div className="label-mono">{h.hour}</div>
              <div className="numeric mt-1 text-sm">{fmt(h.actual ?? h.predicted)}</div>
              <div className={cn("mt-0.5 text-[11px]", short ? "text-signal-crit" : "text-signal-ok")}>
                {h.deviation > 0 ? "+" : ""}{fmt(h.deviation)}
              </div>
              <div className="mt-2 h-1 rounded-full bg-surface-2">
                <div
                  className={cn("h-1 rounded-full", h.actual == null ? "bg-primary/60" : "bg-signal-ok")}
                  style={{ width: `${h.confidence}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="panel border-primary/25 bg-primary/5 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="label-mono text-primary">AI Explanation — {selected.hour}</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["Plan", fmt(selected.plan)], ["Predicted", fmt(selected.predicted)],
            ["Deviation", fmt(selected.deviation)], ["Confidence", `${selected.confidence}%`],
          ].map(([k, v]) => (
            <div key={k}><div className="label-mono mb-1">{k}</div><div className="numeric text-lg">{v}</div></div>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-foreground/90">
          {selected.deviation < -100
            ? `Shortfall driven by the Line 18 operator gap and washing queue at WD-03. Rebalancing 12 operators from Line 07 recovers roughly ${fmt(Math.abs(selected.deviation))} pcs in this window.`
            : `Output tracks plan within tolerance. No corrective action required for ${selected.hour}; keep current manning and monitor packing convergence after 18:00.`}
        </p>
      </div>
    </div>
  );
}
