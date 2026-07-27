import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useFactory } from "@/lib/factory-store";
import { FACTORIES, type Line } from "@/lib/hameem-data";
import { Bar, HealthBadge, Metric, SectionHeader, StatusDot } from "@/components/hameem/primitives";
import { LineDetailDialog } from "@/components/hameem/LineDetailDialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/lines")({
  head: () => ({
    meta: [
      { title: "Production Lines — Ha-Meem OS" },
      {
        name: "description",
        content:
          "All 24 sewing lines with supervisor, hourly output, efficiency, DHU, machine status and AI recommendations for Ha-Meem Group factories.",
      },
      { property: "og:title", content: "Production Lines — Ha-Meem OS" },
      { property: "og:description", content: "Line-level execution status across every Ha-Meem factory." },
    ],
  }),
  component: LinesPage,
});

function LinesPage() {
  const { lines } = useFactory();
  const [q, setQ] = useState("");
  const [factory, setFactory] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Line | null>(null);

  const filtered = useMemo(
    () =>
      lines.filter(
        (l) =>
          (factory === "all" || l.factory === factory) &&
          (status === "all" || l.status === status) &&
          (q === "" || `${l.id} ${l.name} ${l.supervisor} ${l.buyer}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [lines, factory, status, q],
  );

  const avgEff = Math.round(lines.reduce((s, l) => s + l.efficiency, 0) / lines.length);
  const totalOps = lines.reduce((s, l) => s + l.operators, 0);
  const gap = lines.reduce((s, l) => s + Math.max(0, l.requiredOperators - l.operators), 0);

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Lines Online" value={lines.length} sub="4 factories" />
        <Metric label="Avg Efficiency" value={`${avgEff}%`} sub="target 85%" tone={avgEff >= 85 ? "ok" : "warn"} />
        <Metric label="Operators" value={totalOps.toLocaleString()} sub="on the floor now" />
        <Metric label="Operator Gap" value={gap} sub="below balance" tone={gap ? "crit" : "ok"} />
      </div>

      <SectionHeader eyebrow="Production Lines" title="Line execution status" description="Click any line for the full workspace: supervisor, output, quality, machines and AI recommendation." />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search line or supervisor…" className="w-64 border-hairline bg-surface-2 pl-8" />
        </div>
        <Select value={factory} onValueChange={setFactory}>
          <SelectTrigger className="w-52 border-hairline bg-surface-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All factories</SelectItem>
            {FACTORIES.map((f) => (
              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40 border-hairline bg-surface-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All status</SelectItem>
            <SelectItem value="ahead">Ahead</SelectItem>
            <SelectItem value="healthy">Healthy</SelectItem>
            <SelectItem value="behind">Behind</SelectItem>
            <SelectItem value="risk">At Risk</SelectItem>
          </SelectContent>
        </Select>
        <span className="label-mono ml-auto">{filtered.length} lines</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((l) => (
          <button key={l.id} onClick={() => setSelected(l)} className="panel panel-hover p-4 text-left">
            <div className="flex items-center gap-2">
              <StatusDot status={l.status} pulse={l.status === "risk"} />
              <span className="font-display text-sm font-semibold">{l.name}</span>
              <span className="label-mono">{l.factory}</span>
              <span className="ml-auto"><HealthBadge status={l.status} /></span>
            </div>
            <div className="mt-1 text-[12px] text-muted-foreground">{l.supervisor} · {l.buyer}</div>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {[
                [`${l.hourly}`, "pcs/h"],
                [`${l.efficiency}%`, "eff"],
                [`${l.dhu}`, "dhu"],
                [`${l.operators}/${l.requiredOperators}`, "ops"],
              ].map(([v, k]) => (
                <div key={k}>
                  <div className="numeric text-sm">{v}</div>
                  <div className="label-mono text-[9px]">{k}</div>
                </div>
              ))}
            </div>
            <div className="mt-3">
              <Bar value={l.efficiency} tone={l.efficiency > 85 ? "ok" : l.efficiency > 72 ? "warn" : "crit"} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>{l.machinesDown ? `${l.machinesDown} machines down` : "All machines running"}</span>
              <span>ETA {l.eta}</span>
            </div>
          </button>
        ))}
      </div>

      <LineDetailDialog line={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
