import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Area, AreaChart, Bar as RBar, BarChart, CartesianGrid, Line as RLine, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { toast } from "sonner";
import { DEFECTS, DHU_TREND } from "@/lib/hameem-data";
import { Metric, SectionHeader, Bar } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { chartTheme, ChartTip } from "@/components/hameem/chart-theme";

export const Route = createFileRoute("/quality")({
  head: () => ({
    meta: [
      { title: "Quality Control — Ha-Meem OS" },
      {
        name: "description",
        content:
          "DHU tracking, defect trends, rework rates and top defect types by production line for Ha-Meem Group garment manufacturing.",
      },
      { property: "og:title", content: "Quality Control — Ha-Meem OS" },
      { property: "og:description", content: "Drill into every defect before it becomes a claim." },
    ],
  }),
  component: QualityPage,
});

function QualityPage() {
  const [open, setOpen] = useState<(typeof DEFECTS)[number] | null>(null);
  const total = DEFECTS.reduce((s, d) => s + d.count, 0);

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Plant DHU" value="2.3" sub="buyer ceiling 2.5" tone="ok" />
        <Metric label="Rework Rate" value="2.8%" sub="-0.2 vs yesterday" tone="ok" />
        <Metric label="Defects Today" value={total.toLocaleString()} sub="across 24 lines" tone="warn" />
        <Metric label="Lines Above Ceiling" value="2" sub="Line 12 · Line 21" tone="crit" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="panel p-4">
          <SectionHeader eyebrow="Trend" title="DHU vs rework, last 7 days" />
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={DHU_TREND}>
              <defs>
                <linearGradient id="dhuFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid {...chartTheme.grid} />
              <XAxis dataKey="day" {...chartTheme.axis} />
              <YAxis {...chartTheme.axis} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="dhu" stroke="var(--chart-1)" fill="url(#dhuFill)" strokeWidth={2} />
              <RLine type="monotone" dataKey="rework" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel p-4">
          <SectionHeader eyebrow="Pareto" title="Top defect types" />
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={DEFECTS} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid {...chartTheme.grid} horizontal={false} />
              <XAxis type="number" {...chartTheme.axis} />
              <YAxis type="category" dataKey="type" width={130} {...chartTheme.axis} />
              <Tooltip content={<ChartTip />} cursor={{ fill: "var(--surface-2)" }} />
              <RBar dataKey="count" fill="var(--chart-1)" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <SectionHeader eyebrow="Drill Down" title="Defect register" description="Click any defect to open the affected line and containment actions." />
      <div className="panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Defect Type</TableHead>
              <TableHead>Count</TableHead>
              <TableHead>Share</TableHead>
              <TableHead>Trend</TableHead>
              <TableHead>Worst Line</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {DEFECTS.map((d) => (
              <TableRow key={d.type} className="cursor-pointer" onClick={() => setOpen(d)}>
                <TableCell>{d.type}</TableCell>
                <TableCell className="numeric">{d.count}</TableCell>
                <TableCell className="w-48">
                  <div className="flex items-center gap-2">
                    <Bar value={(d.count / total) * 100 * 3} tone="warn" />
                    <span className="numeric text-xs">{Math.round((d.count / total) * 100)}%</span>
                  </div>
                </TableCell>
                <TableCell className={d.trend > 0 ? "text-signal-crit" : "text-signal-ok"}>
                  {d.trend > 0 ? `+${d.trend}%` : `${d.trend}%`}
                </TableCell>
                <TableCell className="font-mono text-xs">{d.line}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-lg border-hairline bg-surface">
          {open && (
            <>
              <DialogHeader><DialogTitle className="font-display">{open.type}</DialogTitle></DialogHeader>
              <div className="grid grid-cols-3 gap-4">
                <div><div className="label-mono mb-1">Count</div><div className="numeric text-lg">{open.count}</div></div>
                <div><div className="label-mono mb-1">Trend</div><div className="numeric text-lg">{open.trend > 0 ? "+" : ""}{open.trend}%</div></div>
                <div><div className="label-mono mb-1">Line</div><div className="numeric text-lg">{open.line}</div></div>
              </div>
              <p className="text-[13px] text-muted-foreground">
                Concentrated on {open.line} between 10:00 and 13:00. Root cause traced to needle change interval
                and operator rotation on the critical operation. Containment: 100% inline audit for two hours.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Start 100% Audit", "Force Needle Change", "Notify QC Head", "Hold Lot"].map((a) => (
                  <Button key={a} size="sm" variant="secondary" onClick={() => toast.success(`${a} — dispatched`)}>{a}</Button>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
