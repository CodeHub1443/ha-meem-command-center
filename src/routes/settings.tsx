import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { FACTORIES } from "@/lib/hameem-data";
import { SectionHeader } from "@/components/hameem/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Ha-Meem OS" },
      {
        name: "description",
        content:
          "Configure plant thresholds, alert routing, AI autonomy level and shift windows for the Ha-Meem Group production command center.",
      },
      { property: "og:title", content: "Settings — Ha-Meem OS" },
      { property: "og:description", content: "Tune thresholds, alerts and AI autonomy." },
    ],
  }),
  component: SettingsPage,
});

const AUTONOMY = [
  { key: "advise", label: "Advisory", desc: "AI recommends, humans execute every action." },
  { key: "assist", label: "Assisted", desc: "AI prepares dispatch-ready actions for one-click approval." },
  { key: "auto", label: "Semi-autonomous", desc: "AI auto-executes low-risk actions and reports afterwards." },
];

function SettingsPage() {
  const [autonomy, setAutonomy] = useState("assist");
  const [dhu, setDhu] = useState("2.5");
  const [eff, setEff] = useState("85");
  const [alerts, setAlerts] = useState({ critical: true, quality: true, material: false, machine: true });

  return (
    <div className="space-y-5 pb-10">
      <SectionHeader eyebrow="Settings" title="Command center configuration" description="Applies to all four factories and 24 production lines." />

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="panel p-5">
          <div className="label-mono mb-4">AI autonomy level</div>
          <div className="space-y-2">
            {AUTONOMY.map((a) => (
              <button
                key={a.key}
                onClick={() => setAutonomy(a.key)}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition-colors",
                  autonomy === a.key ? "border-primary/50 bg-primary/5" : "border-hairline bg-surface-2 hover:border-primary/30",
                )}
              >
                <div className="text-[13px] font-medium">{a.label}</div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">{a.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="label-mono mb-4">Thresholds</div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="dhu">DHU ceiling</Label>
              <Input id="dhu" value={dhu} onChange={(e) => setDhu(e.target.value)} className="bg-surface-2" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="eff">Minimum line efficiency (%)</Label>
              <Input id="eff" value={eff} onChange={(e) => setEff(e.target.value)} className="bg-surface-2" />
            </div>
            <Separator className="bg-hairline" />
            <div className="label-mono">Alert routing</div>
            {Object.entries(alerts).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between">
                <span className="text-[13px] capitalize">{k} alerts</span>
                <Switch checked={v} onCheckedChange={(c) => setAlerts((p) => ({ ...p, [k]: c }))} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel p-5">
        <div className="label-mono mb-3">Factories in scope</div>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {FACTORIES.map((f) => (
            <div key={f.id} className="rounded-lg border border-hairline bg-surface-2 p-3">
              <div className="text-[13px] font-medium">{f.name}</div>
              <div className="label-mono mt-0.5">{f.location} · {f.lines} lines</div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => toast.success("Configuration saved")}>Save configuration</Button>
      </div>
    </div>
  );
}
