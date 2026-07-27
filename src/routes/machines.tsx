import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { MACHINES, type Machine } from "@/lib/hameem-data";
import { Bar, Metric, SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/machines")({
  head: () => ({
    meta: [
      { title: "Machine Health — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Predictive machine health for Ha-Meem sewing, washing and finishing equipment: running state, failure risk and remaining useful life.",
      },
      { property: "og:title", content: "Machine Health — Ha-Meem OS" },
      { property: "og:description", content: "Predict failures before they stop a line." },
    ],
  }),
  component: MachinesPage,
});

const statusTone: Record<Machine["status"], string> = {
  running: "border-signal-ok/40 bg-signal-ok/10 text-signal-ok",
  idle: "border-hairline bg-surface-2 text-muted-foreground",
  maintenance: "border-signal-warn/40 bg-signal-warn/10 text-signal-warn",
  breakdown: "border-signal-crit/40 bg-signal-crit/10 text-signal-crit",
};

function MachinesPage() {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<Machine | null>(null);

  const list = useMemo(() => MACHINES.filter((m) => filter === "all" || m.status === filter), [filter]);
  const count = (s: Machine["status"]) => MACHINES.filter((m) => m.status === s).length;

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Running" value={count("running")} sub="machines in production" tone="ok" />
        <Metric label="Idle" value={count("idle")} sub="available capacity" />
        <Metric label="Maintenance" value={count("maintenance")} sub="scheduled service" tone="warn" />
        <Metric label="Breakdown" value={count("breakdown")} sub="line impact active" tone="crit" />
      </div>

      <SectionHeader
        eyebrow="Machine Health"
        title="Equipment register"
        description="Remaining useful life is predicted from vibration, temperature and cycle counts."
        action={
          <div className="flex flex-wrap gap-1.5">
            {["all", "running", "idle", "maintenance", "breakdown"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-[11px] capitalize transition-colors",
                  filter === f ? "border-primary/50 bg-primary/10 text-foreground" : "border-hairline bg-surface-2 text-muted-foreground",
                )}
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      <div className="panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Machine</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Line</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Failure Risk</TableHead>
              <TableHead>RUL (h)</TableHead>
              <TableHead>Run Hours</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((m) => (
              <TableRow key={m.id} className="cursor-pointer" onClick={() => setOpen(m)}>
                <TableCell className="font-mono text-xs">{m.id}</TableCell>
                <TableCell>{m.model}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{m.line}</TableCell>
                <TableCell>
                  <span className={cn("rounded-full border px-2 py-0.5 text-[10px] capitalize", statusTone[m.status])}>
                    {m.status}
                  </span>
                </TableCell>
                <TableCell className="w-44">
                  <div className="flex items-center gap-2">
                    <Bar value={m.failureRisk} tone={m.failureRisk > 60 ? "crit" : m.failureRisk > 30 ? "warn" : "ok"} />
                    <span className="numeric text-xs">{m.failureRisk}%</span>
                  </div>
                </TableCell>
                <TableCell className="numeric">{m.rul}</TableCell>
                <TableCell className="numeric text-muted-foreground">{m.hours.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-lg border-hairline bg-surface">
          {open && (
            <>
              <DialogHeader><DialogTitle className="font-display">{open.id} · {open.model}</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  ["Line", open.line], ["Status", open.status], ["Failure risk", `${open.failureRisk}%`],
                  ["Remaining life", `${open.rul} h`], ["Run hours", open.hours.toLocaleString()], ["Last service", open.lastService],
                ].map(([k, v]) => (
                  <div key={k}><div className="label-mono mb-1">{k}</div><div className="text-sm capitalize">{v}</div></div>
                ))}
              </div>
              <p className="text-[13px] text-muted-foreground">
                Production AI predicts a {open.failureRisk}% probability of stoppage within the next 48 running
                hours based on thermal drift and cycle count since last service.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Schedule Maintenance", "Assign Technician", "Swap to Standby", "Order Spare"].map((a) => (
                  <Button key={a} size="sm" variant="secondary" onClick={() => toast.success(`${a} — ${open.id}`)}>{a}</Button>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
