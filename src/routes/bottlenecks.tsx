import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useFactory } from "@/lib/factory-store";
import { BOTTLENECKS, type Bottleneck } from "@/lib/hameem-data";
import { Metric, SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bottlenecks")({
  head: () => ({
    meta: [
      { title: "Bottleneck Command Center — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Real-time bottleneck detection for Ha-Meem production: operator shortages, packing constraints, machine drift and material delays with root cause and corrective actions.",
      },
      { property: "og:title", content: "Bottleneck Command Center — Ha-Meem OS" },
      { property: "og:description", content: "Detect, diagnose and clear every production constraint." },
    ],
  }),
  component: BottlenecksPage,
});

const sevTone: Record<Bottleneck["severity"], string> = {
  critical: "border-signal-crit/40 bg-signal-crit/10 text-signal-crit",
  high: "border-signal-late/40 bg-signal-late/10 text-signal-late",
  medium: "border-signal-warn/40 bg-signal-warn/10 text-signal-warn",
};

function BottlenecksPage() {
  const { resolved, resolveBottleneck, alerts, dismissAlert } = useFactory();
  const [open, setOpen] = useState<Bottleneck | null>(null);
  const [filter, setFilter] = useState("all");

  const list = BOTTLENECKS.filter((b) => filter === "all" || b.severity === filter);
  const active = BOTTLENECKS.filter((b) => !resolved.includes(b.id));

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Active Bottlenecks" value={active.length} sub="across 4 factories" tone={active.length ? "crit" : "ok"} />
        <Metric label="Critical" value={active.filter((b) => b.severity === "critical").length} sub="output-blocking" tone="crit" />
        <Metric label="Cleared Today" value={resolved.length} sub="corrective actions dispatched" tone="ok" />
        <Metric label="Output Protected" value="+3,520" sub="pcs recovered by actions" tone="ai" />
      </div>

      <SectionHeader
        eyebrow="Bottleneck Command Center"
        title="Live constraints"
        description="Every constraint carries a root cause and pre-computed corrective actions. Click to open."
        action={
          <div className="flex gap-1.5">
            {["all", "critical", "high", "medium"].map((f) => (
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

      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((b) => {
          const done = resolved.includes(b.id);
          return (
            <button
              key={b.id}
              onClick={() => setOpen(b)}
              className={cn("panel panel-hover p-4 text-left", done && "opacity-55")}
            >
              <div className="flex items-start gap-3">
                <span className={cn("mt-0.5 rounded-md border p-1.5", sevTone[b.severity])}>
                  {done ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-semibold">{b.title}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] capitalize", sevTone[b.severity])}>
                      {done ? "cleared" : b.severity}
                    </span>
                  </div>
                  <div className="label-mono mt-1">{b.type} · {b.line} · detected {b.detected}</div>
                  <p className="mt-2 text-[13px] text-muted-foreground">{b.impact}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <SectionHeader eyebrow="Smart Alerts" title="Signal stream" />
      <div className="panel divide-y divide-hairline">
        {alerts.map((a) => (
          <div key={a.id} className="flex items-center gap-3 p-3">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                a.level === "critical" ? "bg-signal-crit pulse-dot" : a.level === "warning" ? "bg-signal-warn" : "bg-primary",
              )}
            />
            <div className="min-w-0">
              <div className="text-[13px] font-medium">{a.title}</div>
              <div className="text-[11px] text-muted-foreground">{a.detail}</div>
            </div>
            <span className="ml-auto font-mono text-[10px] text-muted-foreground">{a.time}</span>
            <Button size="sm" variant="ghost" className="h-7" onClick={() => dismissAlert(a.id)}>
              Acknowledge
            </Button>
          </div>
        ))}
        {alerts.length === 0 && <div className="p-6 text-center text-sm text-signal-ok">All alerts acknowledged</div>}
      </div>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-xl border-hairline bg-surface">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">{open.title}</DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-4">
                {[["Type", open.type], ["Location", open.line], ["Detected", open.detected]].map(([k, v]) => (
                  <div key={k}>
                    <div className="label-mono mb-1">{k}</div>
                    <div className="text-sm">{v}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="label-mono mb-1">Production Impact</div>
                <div className="text-sm text-signal-crit">{open.impact}</div>
              </div>
              <div className="rounded-lg border border-hairline bg-surface-2 p-3">
                <div className="label-mono mb-1">Root Cause</div>
                <p className="text-[13px] leading-relaxed text-foreground/90">{open.rootCause}</p>
              </div>
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span className="label-mono text-primary">Suggested Corrective Actions</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {open.actions.map((a) => (
                    <Button key={a} size="sm" variant="secondary" onClick={() => toast.success(`${a} — dispatched`)}>
                      {a}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setOpen(null)}>Close</Button>
                <Button
                  onClick={() => {
                    resolveBottleneck(open.id);
                    setOpen(null);
                  }}
                >
                  Dispatch & Clear
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
