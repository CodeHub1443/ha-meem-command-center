import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Play, RotateCcw, Sparkles, Check } from "lucide-react";
import { toast } from "sonner";
import { ORDERS, LINES, fmt } from "@/lib/hameem-data";
import { Bar, Metric, SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Scenario Planner — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Simulate operator moves, overtime, line reallocation and order priority changes before committing them to the Ha-Meem production floor.",
      },
      { property: "og:title", content: "AI Scenario Planner — Ha-Meem OS" },
      { property: "og:description", content: "Test every decision before the floor feels it." },
    ],
  }),
  component: PlannerPage,
});

const SCENARIOS = [
  { id: "s1", q: "What if I move 20 operators from Line 07 to Line 18?" },
  { id: "s2", q: "What if Zara ZR-1180 becomes top priority?" },
  { id: "s3", q: "What if washing capacity drops 30% tomorrow?" },
  { id: "s4", q: "What if we add 2 hours overtime on all Sewing lines?" },
];

function PlannerPage() {
  const [operators, setOperators] = useState(12);
  const [overtime, setOvertime] = useState(1);
  const [priority, setPriority] = useState(ORDERS[0].id);
  const [ran, setRan] = useState(false);
  const [applied, setApplied] = useState(false);

  const result = useMemo(() => {
    const gainPcs = operators * 190 + overtime * 6400;
    const eff = 82.7 + operators * 0.18 + overtime * 0.9;
    const dhu = 2.3 + overtime * 0.12;
    const cost = overtime * 184000 + operators * 900;
    return {
      gainPcs,
      eff: Math.min(97, eff),
      dhu: Number(dhu.toFixed(2)),
      cost,
      success: Math.min(99.8, 98.2 + gainPcs / 26000),
    };
  }, [operators, overtime]);

  const order = ORDERS.find((o) => o.id === priority)!;

  return (
    <div className="space-y-5 pb-10">
      <SectionHeader
        eyebrow="AI Scenario Planner"
        title="Simulate before you commit"
        description="Adjust the levers, run the simulation, then push the plan to the floor as dispatched instructions."
      />

      <div className="grid gap-4 xl:grid-cols-[1.05fr_1fr]">
        <div className="panel p-5">
          <div className="label-mono mb-4">Scenario levers</div>

          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-[13px]">Operators moved to constrained lines</span>
                <span className="numeric text-sm text-primary">{operators}</span>
              </div>
              <Slider value={[operators]} onValueChange={(v) => { setOperators(v[0]); setRan(false); }} min={0} max={40} step={1} />
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-[13px]">Overtime hours across Sewing</span>
                <span className="numeric text-sm text-primary">{overtime}h</span>
              </div>
              <Slider value={[overtime]} onValueChange={(v) => { setOvertime(v[0]); setRan(false); }} min={0} max={4} step={1} />
            </div>

            <div>
              <div className="mb-2 text-[13px]">Elevate order priority</div>
              <div className="flex flex-wrap gap-1.5">
                {ORDERS.slice(0, 6).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => { setPriority(o.id); setRan(false); }}
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors",
                      priority === o.id ? "border-primary/50 bg-primary/10 text-foreground" : "border-hairline bg-surface-2 text-muted-foreground",
                    )}
                  >
                    {o.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-2">
            <Button onClick={() => { setRan(true); setApplied(false); toast.success("Simulation complete"); }}>
              <Play className="mr-1.5 h-3.5 w-3.5" /> Run simulation
            </Button>
            <Button variant="ghost" onClick={() => { setOperators(12); setOvertime(1); setRan(false); setApplied(false); }}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
            </Button>
          </div>

          <div className="mt-6 border-t border-hairline pt-4">
            <div className="label-mono mb-2">Preset questions</div>
            <div className="flex flex-col gap-1.5">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setRan(true); toast.success("Scenario loaded into simulator"); }}
                  className="rounded-md border border-hairline bg-surface-2 px-3 py-2 text-left text-[12px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {s.q}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Metric label="Output Gain" value={ran ? `+${fmt(result.gainPcs)}` : "—"} sub="pcs vs baseline" tone="ok" />
            <Metric label="Efficiency" value={ran ? `${result.eff.toFixed(1)}%` : "—"} sub="plant weighted" tone="ai" />
            <Metric label="Projected DHU" value={ran ? result.dhu : "—"} sub="quality trade-off" tone={result.dhu > 2.5 ? "warn" : "ok"} />
            <Metric label="Added Cost" value={ran ? `৳${fmt(result.cost)}` : "—"} sub="overtime + reallocation" tone="warn" />
          </div>

          <div className={cn("panel p-5", ran && "border-primary/30 bg-primary/5")}>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="label-mono text-primary">AI verdict</span>
            </div>
            {!ran ? (
              <p className="text-[13px] text-muted-foreground">
                Set the levers and run the simulation. The model evaluates output, efficiency, quality and cost
                against the live plan for all 24 lines.
              </p>
            ) : (
              <>
                <p className="text-[13px] leading-relaxed text-foreground/90">
                  Moving {operators} operators and adding {overtime}h overtime raises on-time success from 98.2%
                  to <span className="text-signal-ok">{result.success.toFixed(1)}%</span>. Order {order.id} ({order.buyer})
                  clears its cut-off with margin. Quality risk rises to DHU {result.dhu}; hold 100% inline audit on
                  the overtime window to contain it.
                </p>
                <div className="mt-4 space-y-2">
                  {[
                    ["On-time success", `${result.success.toFixed(1)}%`, result.success],
                    ["Capacity utilisation", `${Math.min(99, 84 + operators * 0.3).toFixed(0)}%`, Math.min(99, 84 + operators * 0.3)],
                    ["Quality confidence", `${Math.max(70, 96 - overtime * 5).toFixed(0)}%`, Math.max(70, 96 - overtime * 5)],
                  ].map(([label, v, val]) => (
                    <div key={label as string}>
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span className="text-muted-foreground">{label}</span>
                        <span className="numeric">{v}</span>
                      </div>
                      <Bar value={val as number} tone="ai" />
                    </div>
                  ))}
                </div>
                <Button
                  className="mt-5 w-full"
                  disabled={applied}
                  onClick={() => { setApplied(true); toast.success("Plan dispatched to floor supervisors"); }}
                >
                  {applied ? <><Check className="mr-1.5 h-3.5 w-3.5" /> Plan applied</> : "Apply plan to floor"}
                </Button>
              </>
            )}
          </div>

          <div className="panel p-4">
            <div className="label-mono mb-2">Affected lines</div>
            <div className="flex flex-wrap gap-1.5">
              {LINES.slice(0, 10).map((l) => (
                <span key={l.id} className="rounded-md border border-hairline bg-surface-2 px-2 py-1 font-mono text-[11px] text-muted-foreground">
                  {l.id}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
