import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bar as RBar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { MATERIALS, fmt } from "@/lib/hameem-data";
import { Bar, Metric, SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { chartTheme, ChartTip } from "@/components/hameem/chart-theme";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/materials")({
  head: () => ({
    meta: [
      { title: "Material Flow — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Fabric, accessories, thread and packaging inventory against consumption rate and remaining production hours for Ha-Meem Group.",
      },
      { property: "og:title", content: "Material Flow — Ha-Meem OS" },
      { property: "og:description", content: "Know exactly how many production hours of material remain." },
    ],
  }),
  component: MaterialsPage,
});

function MaterialsPage() {
  const [type, setType] = useState("all");
  const [open, setOpen] = useState<(typeof MATERIALS)[number] | null>(null);
  const types = ["all", ...Array.from(new Set(MATERIALS.map((m) => m.type)))];
  const list = MATERIALS.filter((m) => type === "all" || m.type === type);
  const critical = MATERIALS.filter((m) => m.hours < 7).length;

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Material Lines" value={MATERIALS.length} sub="tracked SKUs" />
        <Metric label="Below 7h Cover" value={critical} sub="replenish this shift" tone="crit" />
        <Metric label="Avg Waste" value="1.8%" sub="target below 2.5%" tone="ok" />
        <Metric label="Bonded Holds" value="4" sub="denim rolls in customs" tone="warn" />
      </div>

      <SectionHeader
        eyebrow="Material Flow"
        title="Inventory vs consumption"
        description="Remaining production hours are computed from live consumption rate per material."
        action={
          <div className="flex flex-wrap gap-1.5">
            {types.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-[11px] transition-colors",
                  type === t ? "border-primary/50 bg-primary/10 text-foreground" : "border-hairline bg-surface-2 text-muted-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((m) => (
          <button key={m.name} onClick={() => setOpen(m)} className="panel panel-hover p-4 text-left">
            <div className="label-mono">{m.type}</div>
            <div className="mt-1 font-display text-sm font-semibold">{m.name}</div>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <div className="numeric text-lg">{fmt(m.stock)}</div>
                <div className="label-mono">{m.unit} in stock</div>
              </div>
              <div className="text-right">
                <div className={cn("numeric text-lg", m.hours < 7 ? "text-signal-crit" : "text-signal-ok")}>{m.hours}h</div>
                <div className="label-mono">cover</div>
              </div>
            </div>
            <div className="mt-3"><Bar value={Math.min(100, m.hours * 7)} tone={m.hours < 7 ? "crit" : "ok"} /></div>
            <div className="mt-2 text-[11px] text-muted-foreground">
              {fmt(m.consumption)} {m.unit}/h · waste {m.waste}%
            </div>
          </button>
        ))}
      </div>

      <div className="panel p-4">
        <SectionHeader eyebrow="Consumption" title="Hourly consumption by material" />
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={MATERIALS} margin={{ bottom: 40 }}>
            <CartesianGrid {...chartTheme.grid} />
            <XAxis dataKey="name" {...chartTheme.axis} interval={0} angle={-20} textAnchor="end" height={70} />
            <YAxis {...chartTheme.axis} />
            <Tooltip content={<ChartTip />} cursor={{ fill: "var(--surface-2)" }} />
            <RBar dataKey="consumption" fill="var(--chart-1)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-lg border-hairline bg-surface">
          {open && (
            <>
              <DialogHeader><DialogTitle className="font-display">{open.name}</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  ["Stock", `${fmt(open.stock)} ${open.unit}`], ["Consumption", `${fmt(open.consumption)}/h`],
                  ["Waste", `${open.waste}%`], ["Cover", `${open.hours} h`],
                ].map(([k, v]) => (
                  <div key={k}><div className="label-mono mb-1">{k}</div><div className="text-sm">{v}</div></div>
                ))}
              </div>
              <p className="text-[13px] text-muted-foreground">
                At the current rate, stock depletes at{" "}
                {new Date(Date.now() + open.hours * 3600000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}.
                Production AI recommends raising a replenishment request now to protect continuity.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Raise Replenishment", "Notify Store", "Reallocate Lot", "Escalate Customs"].map((a) => (
                  <Button key={a} size="sm" variant="secondary" onClick={() => toast.success(`${a} — ${open.name}`)}>{a}</Button>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
