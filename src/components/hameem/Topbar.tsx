import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Bell, Command, PanelRightClose, PanelRightOpen, Search, Sun } from "lucide-react";
import { useFactory } from "@/lib/factory-store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const titles: Record<string, string> = {
  "/": "Mission Overview",
  "/orders": "Today's Orders",
  "/lines": "Production Lines",
  "/twin": "Digital Factory Twin",
  "/execution": "Production Execution Board",
  "/balancing": "Line Balancing Center",
  "/bottlenecks": "Bottleneck Command Center",
  "/quality": "Quality Control",
  "/machines": "Machine Health",
  "/materials": "Material Flow",
  "/forecast": "Production Forecast",
  "/reports": "Shift Performance & Reports",
  "/planner": "AI Production Planner",
  "/settings": "Settings",
};

export function Topbar() {
  const { alerts, dismissAlert, setCommandOpen, copilotOpen, setCopilotOpen } = useFactory();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [clock, setClock] = useState("--:--:--");

  useEffect(() => {
    const t = setInterval(
      () => setClock(new Date().toLocaleTimeString("en-GB", { hour12: false })),
      1000,
    );
    return () => clearInterval(t);
  }, []);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-hairline bg-surface/60 px-4 backdrop-blur">
      <div className="min-w-0">
        <div className="label-mono text-[9px]">Ha-Meem Group · Bangladesh</div>
        <h1 className="truncate font-display text-sm font-semibold">{titles[path] ?? "Ha-Meem OS"}</h1>
      </div>

      <button
        onClick={() => setCommandOpen(true)}
        className="ml-auto hidden items-center gap-2 rounded-md border border-hairline bg-surface-2 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Command or search…</span>
        <kbd className="ml-4 flex items-center gap-0.5 rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px]">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <div className="hidden items-center gap-2 rounded-md border border-hairline bg-surface-2 px-3 py-1.5 text-xs xl:flex">
        <Sun className="h-3.5 w-3.5 text-signal-warn" />
        <span className="text-muted-foreground">Ashulia 33°C</span>
        <span className="text-hairline">|</span>
        <span className="font-mono text-foreground">{clock}</span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative h-8 w-8">
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-signal-crit text-[9px] font-semibold text-destructive-foreground">
                {alerts.length}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="label-mono">Smart Alerts</DropdownMenuLabel>
          {alerts.length === 0 && <div className="px-2 py-4 text-center text-xs text-muted-foreground">All alerts cleared</div>}
          {alerts.map((a) => (
            <DropdownMenuItem
              key={a.id}
              onSelect={(e) => {
                e.preventDefault();
                dismissAlert(a.id);
              }}
              className="flex-col items-start gap-0.5 py-2"
            >
              <div className="flex w-full items-center gap-2">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    a.level === "critical" ? "bg-signal-crit" : a.level === "warning" ? "bg-signal-warn" : "bg-primary",
                  )}
                />
                <span className="text-xs font-medium">{a.title}</span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">{a.time}</span>
              </div>
              <span className="pl-3.5 text-[11px] text-muted-foreground">{a.detail}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCopilotOpen(!copilotOpen)}>
        {copilotOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
      </Button>

      <div className="flex items-center gap-2 border-l border-hairline pl-3">
        <div className="hidden text-right leading-tight sm:block">
          <div className="text-xs font-medium">Ashraful Haque</div>
          <div className="label-mono text-[9px]">Production Director</div>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/40 bg-primary/15 text-xs font-semibold text-primary">
          AH
        </div>
      </div>
    </header>
  );
}
