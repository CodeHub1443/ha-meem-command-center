import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { useFactory } from "@/lib/factory-store";
import { FACTORIES, STAGES, type Line } from "@/lib/hameem-data";
import { HealthBadge, Metric, SectionHeader, healthClasses } from "@/components/hameem/primitives";
import { LineDetailDialog } from "@/components/hameem/LineDetailDialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/twin")({
  head: () => ({
    meta: [
      { title: "Digital Factory Twin — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Interactive digital twin of Ha-Meem factory floors: every sewing line, wash bay and packing hall colour-coded by live execution status.",
      },
      { property: "og:title", content: "Digital Factory Twin — Ha-Meem OS" },
      { property: "og:description", content: "Walk the factory floor from the command center." },
    ],
  }),
  component: TwinPage,
});

function TwinPage() {
  const { lines } = useFactory();
  const [factory, setFactory] = useState("AP");
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState<Line | null>(null);

  const shown = lines.filter((l) => l.factory === factory);
  const counts = {
    ahead: lines.filter((l) => l.status === "ahead").length,
    healthy: lines.filter((l) => l.status === "healthy").length,
    behind: lines.filter((l) => l.status === "behind").length,
    risk: lines.filter((l) => l.status === "risk").length,
  };

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Lines Ahead" value={counts.ahead} sub="spare capacity available" tone="ai" />
        <Metric label="Healthy" value={counts.healthy} sub="running to balance" tone="ok" />
        <Metric label="Behind" value={counts.behind} sub="recoverable this shift" tone="warn" />
        <Metric label="At Risk" value={counts.risk} sub="intervention required" tone="crit" />
      </div>

      <SectionHeader
        eyebrow="Digital Factory Twin"
        title="Live floor visualisation"
        description="Each block is a production line. Colour reflects live execution status. Click a line to open its workspace."
        action={
          <div className="flex gap-1.5">
            <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => setZoom((z) => Math.min(1.4, z + 0.15))}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => setZoom(1)}>
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {FACTORIES.map((f) => (
          <button
            key={f.id}
            onClick={() => setFactory(f.id)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-left text-xs transition-colors",
              factory === f.id
                ? "border-primary/50 bg-primary/10 text-foreground"
                : "border-hairline bg-surface-2 text-muted-foreground hover:text-foreground",
            )}
          >
            <div className="font-medium">{f.name}</div>
            <div className="label-mono text-[9px]">{f.location}</div>
          </button>
        ))}
      </div>

      <div className="command-surface relative overflow-hidden rounded-xl border border-hairline p-6">
        <div
          className="origin-top-left transition-transform duration-300"
          style={{ transform: `scale(${zoom})` }}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="label-mono">Floor A · Sewing Hall</span>
            <span className="h-px flex-1 bg-hairline" />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {shown.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelected(l)}
                className={cn(
                  "group relative overflow-hidden rounded-md border p-3 text-left transition-all hover:-translate-y-0.5",
                  healthClasses[l.status].border,
                  healthClasses[l.status].bg,
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-muted-foreground">{l.id}</span>
                  <span className={cn("h-2 w-2 rounded-full", healthClasses[l.status].dot, l.status === "risk" && "pulse-dot")} />
                </div>
                <div className="mt-1.5 font-display text-sm font-semibold">{l.name}</div>
                <div className="text-[11px] text-muted-foreground">{l.buyer}</div>
                <div className="mt-2 flex items-end justify-between">
                  <span className={cn("numeric text-lg", healthClasses[l.status].text)}>{l.efficiency}%</span>
                  <span className="text-[10px] text-muted-foreground">{l.operators} ops</span>
                </div>
                <div className="mt-2 flex gap-0.5">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-3 flex-1 rounded-[1px]",
                        i < Math.round((l.efficiency / 100) * 12) ? healthClasses[l.status].dot : "bg-surface-3",
                      )}
                    />
                  ))}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span className="label-mono">Flow · Bonded warehouse to export</span>
            <span className="h-px flex-1 bg-hairline" />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {["Bonded Warehouse", "Fabric Inspection", ...STAGES].map((s, i, arr) => (
              <div key={s} className="flex items-center gap-2">
                <div className="rounded-md border border-hairline bg-surface-2 px-3 py-2 text-[11px]">{s}</div>
                {i < arr.length - 1 && <span className="h-px w-5 bg-primary/50" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {(["ahead", "healthy", "behind", "risk"] as const).map((s) => (
          <div key={s} className="flex items-center gap-2 text-xs text-muted-foreground">
            <HealthBadge status={s} />
          </div>
        ))}
      </div>

      <LineDetailDialog line={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
