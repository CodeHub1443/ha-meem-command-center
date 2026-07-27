import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useFactory } from "@/lib/factory-store";
import { Bar, HealthBadge, Metric, SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/balancing")({
  head: () => ({
    meta: [
      { title: "Line Balancing Center — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Interactive workforce balancing across Ha-Meem sewing lines: current vs required operators, efficiency impact and AI transfer recommendations.",
      },
      { property: "og:title", content: "Line Balancing Center — Ha-Meem OS" },
      { property: "og:description", content: "Move operators where output is lost, with predicted gain." },
    ],
  }),
  component: BalancingPage,
});

function BalancingPage() {
  const { lines, rebalance } = useFactory();
  const [from, setFrom] = useState("L-07");
  const [to, setTo] = useState("L-18");
  const [count, setCount] = useState([12]);
  const [preview, setPreview] = useState(false);
  const [rejected, setRejected] = useState(false);

  const surplus = lines.filter((l) => l.operators > l.requiredOperators);
  const deficit = lines.filter((l) => l.operators < l.requiredOperators);
  const gain = Number((count[0] * 0.44).toFixed(1));

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Lines Over Balance" value={surplus.length} sub="operators available" tone="ai" />
        <Metric label="Lines Under Balance" value={deficit.length} sub="output at risk" tone="crit" />
        <Metric label="Transferable Operators" value={surplus.reduce((s, l) => s + (l.operators - l.requiredOperators), 0)} sub="without output loss" />
        <Metric label="Recoverable Output" value="+2,340" sub="pcs by shift end" tone="ok" />
      </div>

      <section className={cn("panel ai-surface p-5", rejected && "opacity-50")}>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="label-mono text-primary">AI Balancing Recommendation</span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="numeric text-2xl">{count[0]}</div>
              <div className="label-mono">operators</div>
            </div>
            <ArrowRight className="h-5 w-5 text-primary" />
            <div>
              <div className="label-mono">From</div>
              <div className="font-display text-lg">{from}</div>
            </div>
            <ArrowRight className="h-5 w-5 text-primary" />
            <div>
              <div className="label-mono">To</div>
              <div className="font-display text-lg">{to}</div>
            </div>
          </div>
          <div className="min-w-[220px] flex-1">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <span>Transfer size</span>
              <span>{count[0]} operators</span>
            </div>
            <Slider value={count} onValueChange={setCount} min={2} max={24} step={1} />
          </div>
          <div className="rounded-md border border-signal-ok/40 bg-signal-ok/10 px-3 py-2 text-center">
            <div className="label-mono text-signal-ok">Predicted gain</div>
            <div className="numeric text-xl text-signal-ok">+{gain}%</div>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              rebalance(from, to, count[0]);
              setRejected(false);
            }}
          >
            Apply
          </Button>
          <Button variant="secondary" onClick={() => setPreview(true)}>Preview</Button>
          <Button
            variant="ghost"
            onClick={() => {
              setRejected(true);
              toast("Recommendation rejected", { description: "Production AI will re-evaluate in 30 minutes." });
            }}
          >
            Reject
          </Button>
        </div>
      </section>

      <SectionHeader eyebrow="Workforce Map" title="Operators by line" description="Select a source and destination line, then apply the transfer." />

      <div className="panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Line</TableHead>
              <TableHead>Supervisor</TableHead>
              <TableHead>Current</TableHead>
              <TableHead>Required</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Efficiency</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Select</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((l) => {
              const delta = l.operators - l.requiredOperators;
              return (
                <TableRow key={l.id}>
                  <TableCell className="font-mono text-xs">{l.id}</TableCell>
                  <TableCell className="text-muted-foreground">{l.supervisor}</TableCell>
                  <TableCell className="numeric">{l.operators}</TableCell>
                  <TableCell className="numeric text-muted-foreground">{l.requiredOperators}</TableCell>
                  <TableCell className={cn("numeric", delta < 0 ? "text-signal-crit" : delta > 0 ? "text-signal-ok" : "")}>
                    {delta > 0 ? `+${delta}` : delta}
                  </TableCell>
                  <TableCell className="w-40">
                    <div className="flex items-center gap-2">
                      <Bar value={l.efficiency} tone={l.efficiency > 85 ? "ok" : l.efficiency > 72 ? "warn" : "crit"} />
                      <span className="numeric text-xs">{l.efficiency}%</span>
                    </div>
                  </TableCell>
                  <TableCell><HealthBadge status={l.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant={from === l.id ? "default" : "secondary"} className="h-7 px-2 text-[11px]" onClick={() => setFrom(l.id)}>
                        From
                      </Button>
                      <Button size="sm" variant={to === l.id ? "default" : "secondary"} className="h-7 px-2 text-[11px]" onClick={() => setTo(l.id)}>
                        To
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-w-lg border-hairline bg-surface">
          <DialogHeader>
            <DialogTitle className="font-display">Simulation — {count[0]} operators {from} → {to}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            {[
              [`${from} efficiency`, "94% → 92%", "warn"],
              [`${to} efficiency`, `63% → ${Math.min(97, 63 + Math.round(gain * 1.1))}%`, "ok"],
              ["Network output", `+${(count[0] * 195).toLocaleString()} pcs by 22:00`, "ok"],
              ["Mission success", "98.2% → 99.6%", "ok"],
            ].map(([k, v, tone]) => (
              <div key={k} className="flex items-center justify-between rounded-md border border-hairline bg-surface-2 px-3 py-2">
                <span className="text-muted-foreground">{k}</span>
                <span className={tone === "ok" ? "text-signal-ok" : "text-signal-late"}>{v}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPreview(false)}>Close</Button>
            <Button
              onClick={() => {
                rebalance(from, to, count[0]);
                setPreview(false);
              }}
            >
              Apply Transfer
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
