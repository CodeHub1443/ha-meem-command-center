import { Sparkles, User2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bar, HealthBadge } from "./primitives";
import { useFactory } from "@/lib/factory-store";
import type { Line } from "@/lib/hameem-data";

export function LineDetailDialog({ line, onClose }: { line: Line | null; onClose: () => void }) {
  const { rebalance, orders } = useFactory();
  if (!line) return null;
  const order = orders.find((o) => o.id === line.order);

  const stats: [string, string][] = [
    ["Supervisor", line.supervisor],
    ["Current Order", `${order?.buyer ?? "—"} · ${order?.style ?? line.order}`],
    ["Hourly Output", `${line.hourly} / ${line.targetHourly} pcs`],
    ["Efficiency", `${line.efficiency}%`],
    ["Quality (DHU)", `${line.dhu}`],
    ["Machines", `${line.machines} total · ${line.machinesDown} down`],
    ["Operators", `${line.operators} of ${line.requiredOperators} required`],
    ["Shift Progress", `${line.shiftProgress}%`],
    ["Expected Completion", line.eta],
  ];

  return (
    <Dialog open={!!line} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl border-hairline bg-surface">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle className="font-display text-lg">{line.name}</DialogTitle>
            <HealthBadge status={line.status} />
            <span className="label-mono ml-auto">{line.factory} · {line.id}</span>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          {stats.map(([k, v]) => (
            <div key={k}>
              <div className="label-mono mb-1">{k}</div>
              <div className="text-sm text-foreground">{v}</div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Shift progress</span>
            <span>{line.shiftProgress}%</span>
          </div>
          <Bar value={line.shiftProgress} tone={line.status === "risk" ? "crit" : "ai"} />
        </div>

        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
          <div className="mb-1.5 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="label-mono text-primary">AI Recommendation</span>
          </div>
          <p className="text-[13px] leading-relaxed text-foreground/90">{line.recommendation}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                rebalance("L-07", line.id, 12);
                onClose();
              }}
            >
              <User2 className="mr-1.5 h-3.5 w-3.5" /> Move Operators
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => toast.success(`Maintenance ticket raised for ${line.name}`)}
            >
              <Wrench className="mr-1.5 h-3.5 w-3.5" /> Raise Maintenance
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => toast.success(`${line.supervisor} notified`)}
            >
              Notify Supervisor
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
