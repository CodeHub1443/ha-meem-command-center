import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";
import { SHIFTS, FACTORIES, DHU_TREND, fmt } from "@/lib/hameem-data";
import { Bar, Metric, SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { chartTheme, ChartTip } from "@/components/hameem/chart-theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Shift Analysis — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Shift-by-shift and factory-level performance reporting for Ha-Meem Group: output vs target, efficiency, DHU and exportable executive summaries.",
      },
      { property: "og:title", content: "Reports & Shift Analysis — Ha-Meem OS" },
      { property: "og:description", content: "Compare shifts, factories and days in one view." },
    ],
  }),
  component: ReportsPage,
});

const RANGES = ["Today", "Yesterday", "This Week", "This Month"];

function ReportsPage() {
  const [range, setRange] = useState("Today");
  const totalOutput = SHIFTS.reduce((s, x) => s + x.output, 0);
  const totalTarget = SHIFTS.reduce((s, x) => s + x.target, 0);

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Total Output" value={fmt(totalOutput)} sub={`${range.toLowerCase()} · pcs`} tone="ai" />
        <Metric label="Target Achievement" value={`${Math.round((totalOutput / totalTarget) * 100)}%`} sub={`target ${fmt(totalTarget)}`} tone="ok" />
        <Metric label="Avg Efficiency" value="82.7%" sub="across 3 shifts" tone="warn" />
        <Metric label="Avg DHU" value="2.6" sub="weighted by output" tone="ok" />
      </div>

      <SectionHeader
        eyebrow="Reports"
        title="Shift comparison"
        description="Morning shift consistently outperforms night shift by 8 efficiency points."
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-[11px] transition-colors",
                  range === r ? "border-primary/50 bg-primary/10 text-foreground" : "border-hairline bg-surface-2 text-muted-foreground",
                )}
              >
                {r}
              </button>
            ))}
            <Button size="sm" variant="secondary" className="ml-1 h-7" onClick={() => toast.success("Executive summary exported (PDF)")}>
              <Download className="mr-1.5 h-3.5 w-3.5" /> Export
            </Button>
          </div>
        }
      />

      <div className="grid gap-3 lg:grid-cols-3">
        {SHIFTS.map((s) => (
          <div key={s.shift} className="panel p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-display text-sm font-semibold">{s.shift}</div>
                <div className="label-mono mt-0.5">{s.window}</div>
              </div>
              <div className="numeric text-right text-lg">{Math.round((s.output / s.target) * 100)}%</div>
            </div>
            <div className="mt-3"><Bar value={(s.output / s.target) * 100} tone={s.efficiency > 85 ? "ok" : "warn"} /></div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[["Output", fmt(s.output)], ["Target", fmt(s.target)], ["Eff.", `${s.efficiency}%`], ["DHU", s.dhu]].map(([k, v]) => (
                <div key={k}><div className="label-mono">{k}</div><div className="numeric text-xs">{v}</div></div>
              ))}
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground">{fmt(s.operators)} operators deployed</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="panel p-4">
          <SectionHeader eyebrow="Shifts" title="Output vs target" />
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={SHIFTS}>
              <CartesianGrid {...chartTheme.grid} />
              <XAxis dataKey="shift" {...chartTheme.axis} />
              <YAxis {...chartTheme.axis} />
              <Tooltip content={<ChartTip />} cursor={{ fill: "var(--surface-2)" }} />
              <RBar dataKey="target" fill="var(--surface-3)" radius={[3, 3, 0, 0]} />
              <RBar dataKey="output" fill="var(--chart-1)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel p-4">
          <SectionHeader eyebrow="Quality" title="DHU by day" />
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={DHU_TREND}>
              <CartesianGrid {...chartTheme.grid} />
              <XAxis dataKey="day" {...chartTheme.axis} />
              <YAxis {...chartTheme.axis} />
              <Tooltip content={<ChartTip />} cursor={{ fill: "var(--surface-2)" }} />
              <RBar dataKey="dhu" fill="var(--chart-4)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <SectionHeader eyebrow="Factories" title="Unit performance" />
      <div className="panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Factory</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Lines</TableHead>
              <TableHead>Efficiency</TableHead>
              <TableHead>Report</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {FACTORIES.map((f, i) => {
              const efficiency = 78 + ((i * 7) % 14);
              return (
                <TableRow key={f.id}>
                  <TableCell>{f.name}</TableCell>
                  <TableCell className="text-muted-foreground">{f.location}</TableCell>
                  <TableCell className="numeric">{f.lines}</TableCell>
                  <TableCell className="w-56">
                    <div className="flex items-center gap-2">
                      <Bar value={efficiency} tone={efficiency > 85 ? "ok" : "warn"} />
                      <span className="numeric text-xs">{efficiency}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost" className="h-7" onClick={() => toast.success(`${f.name} report generated`)}>
                      <FileText className="mr-1.5 h-3.5 w-3.5" /> Generate
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
