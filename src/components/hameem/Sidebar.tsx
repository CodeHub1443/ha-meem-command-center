import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity, Boxes, Building2, ClipboardList, Cpu, Factory, Gauge, LayoutGrid,
  LineChart, Settings, ShieldCheck, Sparkles, Target, Users, Workflow,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Mission Overview", icon: Target },
  { to: "/orders", label: "Today's Orders", icon: ClipboardList },
  { to: "/lines", label: "Production Lines", icon: Gauge },
  { to: "/twin", label: "Factory Twin", icon: Building2 },
  { to: "/execution", label: "Execution Board", icon: Workflow },
  { to: "/balancing", label: "Line Balancing", icon: Users },
  { to: "/bottlenecks", label: "Bottlenecks", icon: Activity },
  { to: "/quality", label: "Quality", icon: ShieldCheck },
  { to: "/machines", label: "Machines", icon: Cpu },
  { to: "/materials", label: "Material Flow", icon: Boxes },
  { to: "/forecast", label: "Forecast", icon: LineChart },
  { to: "/reports", label: "Reports", icon: LayoutGrid },
  { to: "/planner", label: "AI Planner", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function Sidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="hidden w-[232px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex items-center gap-2.5 px-4 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-md border border-primary/40 bg-primary/10">
          <Factory className="h-4.5 w-4.5 text-primary" strokeWidth={1.6} />
        </div>
        <div className="leading-tight">
          <div className="font-display text-sm font-semibold tracking-tight">Ha-Meem OS</div>
          <div className="label-mono text-[9px]">Production Command</div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
        {nav.map((item) => {
          const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <span
                className={cn(
                  "h-4 w-[2px] rounded-full transition-colors",
                  active ? "bg-primary" : "bg-transparent",
                )}
              />
              <Icon className="h-4 w-4" strokeWidth={1.6} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-md border border-hairline bg-surface p-3">
          <div className="label-mono mb-1">Plant Status</div>
          <div className="flex items-center gap-2 text-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-signal-ok pulse-dot" />
            <span className="text-foreground">4 factories online</span>
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">62 lines · 12,670 operators</div>
        </div>
      </div>
    </aside>
  );
}
