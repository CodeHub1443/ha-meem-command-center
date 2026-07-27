import { useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Bar, HealthBadge } from "./primitives";
import { useFactory } from "@/lib/factory-store";
import { STAGES, fmt, type Order } from "@/lib/hameem-data";

export function OrderDetailDialog({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { lines, moveOrder } = useFactory();
  const [tab, setTab] = useState("overview");
  if (!order) return null;

  const orderLines = lines.filter((l) => order.lines.includes(l.id));

  return (
    <Dialog open={!!order} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl border-hairline bg-surface">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-3">
            <DialogTitle className="font-display text-lg">
              {order.buyer} · {order.style}
            </DialogTitle>
            <HealthBadge status={order.health} />
            <span className="label-mono ml-auto">{order.id} · {order.po}</span>
          </div>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-surface-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="lines">Lines</TabsTrigger>
            <TabsTrigger value="stage">Stage Control</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ["Product", order.product],
                ["Order Qty", `${fmt(order.qty)} pcs`],
                ["Produced", `${fmt(order.produced)} pcs`],
                ["Today Target", `${fmt(order.todayTarget)} pcs`],
                ["Today Done", `${fmt(order.todayDone)} pcs`],
                ["Stage", order.stage],
                ["Ship Date", order.ship],
                ["Factory", order.factory],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="label-mono mb-1">{k}</div>
                  <div className="text-sm">{v}</div>
                </div>
              ))}
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Order completion</span>
                <span>{order.progress}%</span>
              </div>
              <Bar value={order.progress} tone={order.health === "risk" ? "crit" : order.health === "behind" ? "warn" : "ok"} />
            </div>
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
              <div className="mb-1.5 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="label-mono text-primary">AI Note</span>
              </div>
              <p className="text-[13px] text-foreground/90">{order.note}</p>
            </div>
          </TabsContent>

          <TabsContent value="lines" className="space-y-2 pt-4">
            {orderLines.map((l) => (
              <div key={l.id} className="flex items-center gap-3 rounded-md border border-hairline bg-surface-2 p-3">
                <div className="w-24">
                  <div className="font-mono text-xs text-muted-foreground">{l.id}</div>
                  <div className="text-sm">{l.name}</div>
                </div>
                <div className="flex-1">
                  <Bar value={l.efficiency} tone={l.efficiency > 85 ? "ok" : l.efficiency > 72 ? "warn" : "crit"} />
                </div>
                <div className="w-16 text-right text-sm">{l.efficiency}%</div>
                <HealthBadge status={l.status} />
              </div>
            ))}
          </TabsContent>

          <TabsContent value="stage" className="space-y-3 pt-4">
            <div className="label-mono">Move order to stage</div>
            <div className="flex flex-wrap gap-2">
              {STAGES.map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={s === order.stage ? "default" : "secondary"}
                  onClick={() => {
                    moveOrder(order.id, s);
                    onClose();
                  }}
                >
                  {s}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button size="sm" variant="secondary" onClick={() => toast.success(`Priority raised for ${order.id}`)}>
                Raise Priority
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toast.success(`Merchandising notified for ${order.id}`)}>
                Notify Merchandising
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
