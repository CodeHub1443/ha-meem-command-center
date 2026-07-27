import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GripVertical } from "lucide-react";
import { useFactory } from "@/lib/factory-store";
import { STAGES, WIP, fmt, type Order, type Stage } from "@/lib/hameem-data";
import { Bar, HealthBadge, SectionHeader } from "@/components/hameem/primitives";
import { OrderDetailDialog } from "@/components/hameem/OrderDetailDialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/execution")({
  head: () => ({
    meta: [
      { title: "Production Execution Board — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Kanban execution board moving Ha-Meem orders across cutting, sewing, washing, finishing and packing with drag-and-drop stage control.",
      },
      { property: "og:title", content: "Production Execution Board — Ha-Meem OS" },
      { property: "og:description", content: "Move orders across every production stage in real time." },
    ],
  }),
  component: ExecutionPage,
});

function ExecutionPage() {
  const { orders, moveOrder } = useFactory();
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [selected, setSelected] = useState<Order | null>(null);

  return (
    <div className="space-y-5 pb-10">
      <SectionHeader
        eyebrow="Production Execution Board"
        title="Stage-by-stage order flow"
        description="Drag an order card into another column to re-sequence it, or click for the production workspace."
      />

      <div className="grid gap-3 lg:grid-cols-5">
        {STAGES.map((stage) => {
          const items = orders.filter((o) => o.stage === stage);
          const wip = WIP.find((w) => w.stage === stage);
          return (
            <div
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(stage);
              }}
              onDragLeave={() => setOver((s) => (s === stage ? null : s))}
              onDrop={() => {
                if (dragging) moveOrder(dragging, stage);
                setDragging(null);
                setOver(null);
              }}
              className={cn(
                "panel flex min-h-[420px] flex-col p-3 transition-colors",
                over === stage && "border-primary/60 bg-primary/5",
              )}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-sm font-semibold">{stage}</span>
                <span className="rounded-full border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-[10px]">
                  {items.length}
                </span>
              </div>
              {wip && (
                <div className="mb-3">
                  <Bar value={wip.congestion} tone={wip.congestion > 85 ? "crit" : wip.congestion > 75 ? "warn" : "ok"} />
                  <div className="mt-1 text-[10px] text-muted-foreground">
                    {fmt(wip.wip)} pcs WIP · {wip.congestion}% congestion
                  </div>
                </div>
              )}
              <div className="space-y-2">
                {items.map((o) => (
                  <div
                    key={o.id}
                    draggable
                    onDragStart={() => setDragging(o.id)}
                    onDragEnd={() => setDragging(null)}
                    onClick={() => setSelected(o)}
                    className={cn(
                      "cursor-grab rounded-md border border-hairline bg-surface-2 p-2.5 transition-colors hover:border-primary/50 active:cursor-grabbing",
                      dragging === o.id && "opacity-40",
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="h-3 w-3 text-muted-foreground" />
                      <span className="text-[13px] font-medium">{o.buyer}</span>
                      <span className="label-mono ml-auto text-[9px]">{o.style}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{fmt(o.qty)} pcs</span>
                      <span>{o.progress}%</span>
                    </div>
                    <div className="mt-1.5"><Bar value={o.progress} tone={o.health === "risk" ? "crit" : "ai"} /></div>
                    <div className="mt-2"><HealthBadge status={o.health} /></div>
                  </div>
                ))}
                {items.length === 0 && (
                  <div className="rounded-md border border-dashed border-hairline p-4 text-center text-[11px] text-muted-foreground">
                    Drop order here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <OrderDetailDialog order={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
