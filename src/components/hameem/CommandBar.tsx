import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity, Boxes, ClipboardList, Cpu, Gauge, LineChart, Search, ShieldCheck, Sparkles, Users, Workflow,
} from "lucide-react";
import { toast } from "sonner";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator,
} from "@/components/ui/command";
import { useFactory } from "@/lib/factory-store";

export function CommandBar() {
  const { commandOpen, setCommandOpen, applyActionPlan, rebalance, orders, lines } = useFactory();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [commandOpen, setCommandOpen]);

  const go = (to: string) => {
    setCommandOpen(false);
    navigate({ to });
  };

  return (
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
      <CommandInput placeholder="Type a command: /optimize /rebalance /orders /forecast /quality /workforce /lines /search" />
      <CommandList>
        <CommandEmpty>No matching command.</CommandEmpty>
        <CommandGroup heading="AI Commands">
          <CommandItem
            value="/optimize optimize production"
            onSelect={() => {
              setCommandOpen(false);
              applyActionPlan();
            }}
          >
            <Sparkles className="mr-2 h-4 w-4 text-primary" />
            /optimize <span className="ml-2 text-xs text-muted-foreground">Execute full AI action plan</span>
          </CommandItem>
          <CommandItem
            value="/rebalance operators workforce"
            onSelect={() => {
              setCommandOpen(false);
              rebalance("L-07", "L-18", 12);
            }}
          >
            <Users className="mr-2 h-4 w-4 text-primary" />
            /rebalance <span className="ml-2 text-xs text-muted-foreground">Move 12 operators L-07 → L-18</span>
          </CommandItem>
          <CommandItem
            value="/search find"
            onSelect={() => {
              setCommandOpen(false);
              toast.info("Search scope set to all 48 live orders");
            }}
          >
            <Search className="mr-2 h-4 w-4" />
            /search <span className="ml-2 text-xs text-muted-foreground">Search orders, lines, machines</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navigate">
          <CommandItem value="/orders" onSelect={() => go("/orders")}>
            <ClipboardList className="mr-2 h-4 w-4" />/orders
          </CommandItem>
          <CommandItem value="/lines" onSelect={() => go("/lines")}>
            <Gauge className="mr-2 h-4 w-4" />/lines
          </CommandItem>
          <CommandItem value="/forecast" onSelect={() => go("/forecast")}>
            <LineChart className="mr-2 h-4 w-4" />/forecast
          </CommandItem>
          <CommandItem value="/quality" onSelect={() => go("/quality")}>
            <ShieldCheck className="mr-2 h-4 w-4" />/quality
          </CommandItem>
          <CommandItem value="/workforce balancing" onSelect={() => go("/balancing")}>
            <Users className="mr-2 h-4 w-4" />/workforce
          </CommandItem>
          <CommandItem value="/machines" onSelect={() => go("/machines")}>
            <Cpu className="mr-2 h-4 w-4" />/machines
          </CommandItem>
          <CommandItem value="/materials" onSelect={() => go("/materials")}>
            <Boxes className="mr-2 h-4 w-4" />/materials
          </CommandItem>
          <CommandItem value="/bottlenecks" onSelect={() => go("/bottlenecks")}>
            <Activity className="mr-2 h-4 w-4" />/bottlenecks
          </CommandItem>
          <CommandItem value="/execution kanban" onSelect={() => go("/execution")}>
            <Workflow className="mr-2 h-4 w-4" />/execution
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Orders">
          {orders.slice(0, 6).map((o) => (
            <CommandItem key={o.id} value={`${o.id} ${o.buyer} ${o.style}`} onSelect={() => go("/orders")}>
              <span className="font-mono text-xs">{o.id}</span>
              <span className="ml-2">{o.buyer} · {o.style}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Lines">
          {lines.slice(0, 6).map((l) => (
            <CommandItem key={l.id} value={`${l.id} ${l.name} ${l.supervisor}`} onSelect={() => go("/lines")}>
              <span className="font-mono text-xs">{l.id}</span>
              <span className="ml-2">{l.supervisor}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
