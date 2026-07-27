import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle, ArrowRight, Bot, CheckCircle2, ChevronRight, Gauge, Package,
  ShieldAlert, Sparkles, Target, TrendingUp, X,
} from "lucide-react";
import { toast } from "sonner";
import { useFactory } from "@/lib/factory-store";
import { ACTION_PLAN, BRIEFING, WIP, fmt } from "@/lib/hameem-data";
import { AnimatedNumber, Bar, HealthBadge, Metric, SectionHeader } from "@/components/hameem/primitives";
import { OrderDetailDialog } from "@/components/hameem/OrderDetailDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Order } from "@/lib/hameem-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mission Overview — Ha-Meem OS Production Command" },
      {
        name: "description",
        content:
          "Today's production mission for Ha-Meem Group: target vs predicted output, mission success probability, orders at risk and the AI morning briefing.",
      },
      { property: "og:title", content: "Mission Overview — Ha-Meem OS" },
      {
        property: "og:description",
        content: "Can we execute today's production? The AI answer, every morning.",
      },
    ],
  }),
  component: MissionOverview,
});

function MissionOverview() {
  const { mission, orders, alerts, applyActionPlan, activityLog, ask, setCopilotOpen } = useFactory();
  const [planOpen, setPlanOpen] = useState(false);
  const [ignored, setIgnored] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);

  const atRisk = orders.filter((o) => o.health === "risk" || o.health === "behind");

  return (
    <div className="space-y-6 pb-10">
      {/* Command header */}
      <section className="command-surface scan-line relative overflow-hidden rounded-xl border border-hairline p-6">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="label-mono mb-2 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-signal-ok pulse-dot" />
              {mission.date} · {mission.shift} · 4 factories online
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              Good Morning, Ashraful
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
              Today's production mission across Apparel Village, Refat Garments, Next Sweater and the Denim
              Washing Unit.
            </p>
          </div>
          <div className="flex items-center gap-5">
            <MissionGauge value={mission.success} />
            <div className="hidden sm:block">
              <div className="label-mono mb-1">Mission Success</div>
              <div className="numeric text-4xl font-semibold text-primary">
                <AnimatedNumber value={mission.success} decimals={1} suffix="%" />
              </div>
              <div className="mt-1 text-xs text-muted-foreground">AI confidence {mission.confidence}%</div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission metrics */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Metric label="Today's Orders" value={<AnimatedNumber value={mission.orders} />} sub="12 buyers · 4 factories" icon={<Package className="h-4 w-4" />} />
        <Metric label="Target" value={<AnimatedNumber value={mission.target} />} sub="pcs across 62 lines" icon={<Target className="h-4 w-4" />} />
        <Metric label="Predicted" value={<AnimatedNumber value={mission.predicted} />} sub="pcs at current run-rate" tone="ai" icon={<TrendingUp className="h-4 w-4" />} />
        <Metric label="Orders At Risk" value={<AnimatedNumber value={mission.atRisk} />} sub="shipment dates exposed" tone={mission.atRisk ? "crit" : "ok"} icon={<ShieldAlert className="h-4 w-4" />} />
        <Metric label="Critical Bottlenecks" value={<AnimatedNumber value={mission.bottlenecks} />} sub="active constraints" tone={mission.bottlenecks ? "warn" : "ok"} icon={<AlertTriangle className="h-4 w-4" />} />
        <Metric label="AI Confidence" value={<AnimatedNumber value={mission.confidence} suffix="%" />} sub="model horizon 10h" tone="ai" icon={<Bot className="h-4 w-4" />} />
      </section>

      {/* AI briefing */}
      <section className="panel ai-surface p-5">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="label-mono text-primary">Production AI · Morning Briefing</span>
          <span className="label-mono ml-auto">Generated 06:04</span>
        </div>
        <p className={cn("max-w-4xl text-[15px] leading-relaxed text-foreground/90", ignored && "opacity-40")}>
          {BRIEFING}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => setPlanOpen(true)}>
            View Action Plan <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              applyActionPlan();
              setIgnored(false);
            }}
          >
            <Sparkles className="mr-1.5 h-4 w-4" /> Solve Automatically
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setIgnored(true);
              toast("Briefing dismissed", { description: "Production AI will re-brief at shift handover." });
            }}
          >
            <X className="mr-1.5 h-4 w-4" /> Ignore
          </Button>
          <Button
            variant="ghost"
            className="ml-auto"
            onClick={() => {
              setCopilotOpen(true);
              ask("What should I prioritize?");
            }}
          >
            Ask Production AI <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* Mission board preview + alerts */}
      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <SectionHeader
            eyebrow="Today's Production Mission"
            title="Orders requiring command attention"
            action={
              <Button variant="secondary" size="sm" asChild>
                <Link to="/orders">Full mission board</Link>
              </Button>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {atRisk.concat(orders.filter((o) => o.health === "ahead")).slice(0, 4).map((o) => (
              <button
                key={o.id}
                onClick={() => setSelected(o)}
                className="panel panel-hover p-4 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-base font-semibold">{o.buyer}</div>
                    <div className="label-mono">{o.style} · {o.product}</div>
                  </div>
                  <HealthBadge status={o.health} />
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <div className="numeric text-xl">{fmt(o.qty)}</div>
                    <div className="label-mono">pcs ordered</div>
                  </div>
                  <div className="text-right">
                    <div className="numeric text-xl text-primary">{o.progress}%</div>
                    <div className="label-mono">complete</div>
                  </div>
                </div>
                <div className="mt-3">
                  <Bar value={o.progress} tone={o.health === "risk" ? "crit" : o.health === "behind" ? "warn" : "ok"} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Stage · {o.stage}</span>
                  <span>Ship {o.ship}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <SectionHeader eyebrow="Smart Alerts" title="Live signals" />
          <div className="panel divide-y divide-hairline">
            {alerts.map((a) => (
              <Link
                key={a.id}
                to="/bottlenecks"
                className="flex items-start gap-3 p-3 transition-colors hover:bg-surface-2"
              >
                <span
                  className={cn(
                    "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                    a.level === "critical" ? "bg-signal-crit pulse-dot" : a.level === "warning" ? "bg-signal-warn" : "bg-primary",
                  )}
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-medium">{a.title}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{a.detail}</div>
                </div>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">{a.time}</span>
              </Link>
            ))}
            {alerts.length === 0 && (
              <div className="flex items-center gap-2 p-6 text-sm text-signal-ok">
                <CheckCircle2 className="h-4 w-4" /> All signals clear
              </div>
            )}
          </div>

          <SectionHeader eyebrow="Command Log" title="Actions taken today" />
          <div className="panel max-h-48 space-y-2 overflow-y-auto p-3">
            {activityLog.map((l) => (
              <div key={l.id} className="flex gap-2 text-[12px]">
                <span className="font-mono text-muted-foreground">{l.time}</span>
                <span className="text-foreground/80">{l.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WIP heatmap */}
      <section>
        <SectionHeader
          eyebrow="WIP Heatmap"
          title="Flow congestion, bonded warehouse to packing"
          description="Colour intensity reflects congestion against stage capacity. Click a stage for detail."
        />
        <div className="grid gap-2 sm:grid-cols-4 xl:grid-cols-7">
          {WIP.map((w) => (
            <Link
              key={w.stage}
              to="/execution"
              className="panel panel-hover relative overflow-hidden p-3"
            >
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, color-mix(in oklab, var(--${
                    w.congestion > 85 ? "signal-crit" : w.congestion > 75 ? "signal-late" : w.congestion > 60 ? "signal-warn" : "signal-ok"
                  }) ${Math.round(w.congestion / 3)}%, transparent), transparent)`,
                }}
              />
              <div className="relative">
                <div className="label-mono mb-2 leading-tight">{w.stage}</div>
                <div className="numeric text-lg">{fmt(w.wip)}</div>
                <div className="text-[11px] text-muted-foreground">WIP pcs</div>
                <div className="mt-2">
                  <Bar
                    value={w.congestion}
                    tone={w.congestion > 85 ? "crit" : w.congestion > 75 ? "warn" : "ok"}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-muted-foreground">{w.congestion}% · {w.note}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Dialog open={planOpen} onOpenChange={setPlanOpen}>
        <DialogContent className="max-w-2xl border-hairline bg-surface">
          <DialogHeader>
            <DialogTitle className="font-display">AI Recovery Action Plan</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Executing all four actions raises mission success from {mission.success}% to a projected 99.6% and
            protects three shipment dates.
          </p>
          <div className="space-y-2">
            {ACTION_PLAN.map((a, i) => (
              <div key={a.id} className="flex items-center gap-3 rounded-md border border-hairline bg-surface-2 p-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-mono text-[11px] text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{a.title}</div>
                  <div className="text-[11px] text-muted-foreground">Owner {a.owner} · {a.pcs}</div>
                </div>
                <span className="shrink-0 rounded-full border border-signal-ok/40 bg-signal-ok/10 px-2 py-0.5 text-[11px] text-signal-ok">
                  {a.gain}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setPlanOpen(false)}>Close</Button>
            <Button
              onClick={() => {
                applyActionPlan();
                setPlanOpen(false);
              }}
            >
              <Gauge className="mr-1.5 h-4 w-4" /> Execute All Actions
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <OrderDetailDialog order={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function MissionGauge({ value }: { value: number }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="7" />
        <circle
          cx="50" cy="50" r={r} fill="none" stroke="var(--primary)" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="numeric text-lg font-semibold">{value.toFixed(1)}%</span>
        <span className="label-mono text-[8px]">execute</span>
      </div>
    </div>
  );
}
