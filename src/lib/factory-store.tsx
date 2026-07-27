import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ALERTS,
  BOTTLENECKS,
  LINES,
  MISSION,
  ORDERS,
  type Alert,
  type Bottleneck,
  type Line,
  type Order,
  type Stage,
} from "./hameem-data";

export interface CopilotAction {
  label: string;
  kind: "navigate" | "rebalance" | "notify" | "schedule" | "open-line" | "open-order";
  payload?: string;
}

export interface CopilotMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  actions?: CopilotAction[];
  pending?: boolean;
}

interface Ctx {
  orders: Order[];
  lines: Line[];
  alerts: Alert[];
  bottlenecks: Bottleneck[];
  resolved: string[];
  mission: typeof MISSION;
  messages: CopilotMessage[];
  copilotOpen: boolean;
  commandOpen: boolean;
  activityLog: { id: string; text: string; time: string }[];
  setCopilotOpen: (v: boolean) => void;
  setCommandOpen: (v: boolean) => void;
  ask: (q: string) => void;
  rebalance: (from: string, to: string, count: number) => void;
  moveOrder: (orderId: string, stage: Stage) => void;
  resolveBottleneck: (id: string) => void;
  dismissAlert: (id: string) => void;
  applyActionPlan: () => void;
  log: (text: string) => void;
}

const FactoryContext = createContext<Ctx | null>(null);

const now = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const answers: { match: RegExp; text: string; actions?: CopilotAction[] }[] = [
  {
    match: /target|achiev|today/i,
    text: "Today's target of 192,500 pcs is 98.2% achievable. Current run-rate projects 189,870 pcs. The 2,630 pcs gap comes from Line 18 (operator shortage, -2,340) and Packing Hall A congestion after 18:00 (-1,180), partially offset by Line 04 and Line 09 running ahead. Executing the two recommended moves closes the gap to 99.6%.",
    actions: [
      { label: "Rebalance Line 07 → 18", kind: "rebalance" },
      { label: "View Forecast", kind: "navigate", payload: "/forecast" },
    ],
  },
  {
    match: /optimi[sz]e.*(line)?\s*12|line\s*12/i,
    text: "Line 12 is at 74% efficiency against an 85% balance. Root cause is needle breakage on 6 machines (interval exceeded) plus deflection on 12oz denim. Forcing a needle change cycle and dropping ply height to 42 recovers an estimated 6.1% efficiency and -0.8 DHU within two hours.",
    actions: [
      { label: "Open Line 12", kind: "open-line", payload: "L-12" },
      { label: "Notify Supervisor", kind: "notify", payload: "Mizanur Rahman" },
    ],
  },
  {
    match: /rebalanc|operator|workforce/i,
    text: "Recommended workforce move: 12 operators from Line 07 (running +6 over balance at 94% efficiency) to Line 18 (12 under balance at 63%). Predicted network gain +5.3% efficiency and +2,340 pcs by shift end. Line 07 output loss is 180 pcs — net positive.",
    actions: [
      { label: "Apply Move", kind: "rebalance" },
      { label: "Open Line Balancing", kind: "navigate", payload: "/balancing" },
    ],
  },
  {
    match: /bottleneck|predict/i,
    text: "Two critical bottlenecks are active and three are emerging. Critical: Line 18 operator shortage (-2,340 pcs) and Packing Hall A capacity after 18:00 (-1,180 pcs). Emerging: wash drum WD-03 thermal drift (6h failure window), needle breakage trend on Line 12, and a customs hold on 4 denim rolls.",
    actions: [
      { label: "Open Bottleneck Center", kind: "navigate", payload: "/bottlenecks" },
      { label: "Generate Schedule", kind: "schedule" },
    ],
  },
  {
    match: /shipment|risk|ship/i,
    text: "Zara ZR-1180 is the highest-risk shipment: 47% complete with a 09 Aug vessel cut-off and a wash drum at risk. H&M HM-932 is second at 63% with a buyer pull-forward request. Levi's LV-724 has schedule float and can absorb the 3h material delay.",
    actions: [
      { label: "Open ZR-1180", kind: "open-order", payload: "ORD-4473" },
      { label: "Notify Merchandising", kind: "notify", payload: "Merchandising" },
    ],
  },
  {
    match: /priorit/i,
    text: "Priority sequence for the next four hours: 1) Restore Line 18 balance — largest single output loss. 2) Divert the Zara wash lot to drum WD-05 before 15:00. 3) Pre-stage cartons and open Packing Hall B at 17:30. 4) Force the needle change cycle on Line 12. Items 1–3 protect shipment dates; item 4 protects quality cost.",
    actions: [
      { label: "Apply Full Action Plan", kind: "rebalance" },
      { label: "Open Mission Board", kind: "navigate", payload: "/orders" },
    ],
  },
  {
    match: /dhu|quality|defect/i,
    text: "Plant DHU is 2.3, inside the 2.5 buyer ceiling but trending up on Line 12 (+0.8 in 3h) and Line 21 (oil spots +12%). Broken stitch is the top defect at 412 units. Forcing needle changes on Line 12 and cleaning the lubrication path on Line 21 brings plant DHU to a projected 2.0 by night shift.",
    actions: [
      { label: "Open Quality Control", kind: "navigate", payload: "/quality" },
      { label: "Open Line 21", kind: "open-line", payload: "L-21" },
    ],
  },
  {
    match: /hourly|output|increase/i,
    text: "Hourly output is 8,410 pcs against an 8,800 plan. The fastest recoverable levers: Line 18 rebalance (+290 pcs/h), Line 12 needle discipline (+140 pcs/h), and moving 2,400 pcs of Zara overflow to Line 04 which has spare capacity (+180 pcs/h). Combined, hourly output reaches 9,020 pcs from 15:00.",
    actions: [
      { label: "Apply Move", kind: "rebalance" },
      { label: "View Forecast", kind: "navigate", payload: "/forecast" },
    ],
  },
  {
    match: /brief|shift/i,
    text: "Shift briefing generated. Afternoon shift starts with 47,420 pcs planned across 24 lines and 4,610 operators. Watch items: Line 18 balance restoration, Packing Hall A convergence at 18:00, WD-03 wash drum thermal drift. Quality focus: broken stitch on Line 12. Target achievement probability at handover: 98.2%.",
    actions: [
      { label: "Notify All Supervisors", kind: "notify", payload: "24 supervisors" },
      { label: "Open Shift Performance", kind: "navigate", payload: "/reports" },
    ],
  },
];

export function FactoryProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(ORDERS);
  const [lines, setLines] = useState<Line[]>(LINES);
  const [alerts, setAlerts] = useState<Alert[]>(ALERTS);
  const [resolved, setResolved] = useState<string[]>([]);
  const [mission, setMission] = useState(MISSION);
  const [copilotOpen, setCopilotOpen] = useState(true);
  const [commandOpen, setCommandOpen] = useState(false);
  const [activityLog, setActivityLog] = useState<{ id: string; text: string; time: string }[]>([
    { id: "a0", text: "Shift A started — 24 lines online", time: "06:00" },
  ]);
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: "m0",
      role: "ai",
      text: "Production AI online. I have ingested 48 live orders, 24 lines and 12,670 operators for today. Mission success probability is 98.2%. Ask me anything, or start with a suggested prompt.",
    },
  ]);

  const log = useCallback((text: string) => {
    setActivityLog((l) => [{ id: crypto.randomUUID(), text, time: now() }, ...l].slice(0, 40));
  }, []);

  const rebalance = useCallback(
    (from: string, to: string, count: number) => {
      setLines((prev) =>
        prev.map((l) => {
          if (l.id === from) return { ...l, operators: l.operators - count, efficiency: Math.max(60, l.efficiency - 2) };
          if (l.id === to) {
            const eff = Math.min(97, l.efficiency + 5.3);
            return {
              ...l,
              operators: l.operators + count,
              efficiency: Math.round(eff),
              hourly: Math.round((eff / 100) * 120),
              status: eff > 80 ? "healthy" : l.status,
              recommendation: "Balance restored. Monitor WIP at station 9 for the next hour.",
            };
          }
          return l;
        }),
      );
      setMission((m) => ({
        ...m,
        predicted: m.predicted + count * 195,
        success: Math.min(99.8, Number((m.success + 1.4).toFixed(1))),
        atRisk: Math.max(0, m.atRisk - 1),
      }));
      log(`Moved ${count} operators ${from} → ${to}`);
      toast.success(`${count} operators moved ${from} → ${to}`, {
        description: "Predicted gain +5.3% efficiency · +2,340 pcs by shift end",
      });
    },
    [log],
  );

  const moveOrder = useCallback(
    (orderId: string, stage: Stage) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, stage } : o)));
      log(`${orderId} moved to ${stage}`);
      toast.success(`${orderId} moved to ${stage}`);
    },
    [log],
  );

  const resolveBottleneck = useCallback(
    (id: string) => {
      setResolved((r) => (r.includes(id) ? r : [...r, id]));
      setMission((m) => ({ ...m, bottlenecks: Math.max(0, m.bottlenecks - 1) }));
      log(`Bottleneck ${id} corrective action dispatched`);
      toast.success("Corrective action dispatched", { description: `${id} assigned to floor supervisor` });
    },
    [log],
  );

  const dismissAlert = useCallback((id: string) => {
    setAlerts((a) => a.filter((x) => x.id !== id));
  }, []);

  const applyActionPlan = useCallback(() => {
    rebalance("L-07", "L-18", 12);
    setResolved(["BN-01", "BN-02", "BN-03", "BN-04"]);
    setMission((m) => ({ ...m, bottlenecks: 0, atRisk: 0, success: 99.6, predicted: 191740 }));
    log("Full AI action plan executed (4 actions)");
    toast.success("Action plan executed", { description: "4 corrective actions dispatched across 3 factories" });
  }, [rebalance, log]);

  const ask = useCallback((q: string) => {
    const uid = crypto.randomUUID();
    const aid = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      { id: uid, role: "user", text: q },
      { id: aid, role: "ai", text: "", pending: true },
    ]);
    const hit = answers.find((a) => a.match.test(q));
    const reply = hit ?? {
      text: `Analysed across 24 lines and 48 orders. Current run-rate projects 189,870 pcs against a 192,500 target. The dominant constraints for "${q.trim()}" remain Line 18 workforce balance and Packing Hall A capacity after 18:00. I can dispatch corrective actions now.`,
      actions: [
        { label: "Apply Move", kind: "rebalance" } as CopilotAction,
        { label: "Open Bottlenecks", kind: "navigate", payload: "/bottlenecks" } as CopilotAction,
      ],
    };
    setTimeout(() => {
      setMessages((m) =>
        m.map((x) => (x.id === aid ? { ...x, pending: false, text: reply.text, actions: reply.actions } : x)),
      );
    }, 900);
  }, []);

  const value = useMemo(
    () => ({
      orders, lines, alerts, bottlenecks: BOTTLENECKS, resolved, mission, messages,
      copilotOpen, commandOpen, activityLog,
      setCopilotOpen, setCommandOpen, ask, rebalance, moveOrder, resolveBottleneck,
      dismissAlert, applyActionPlan, log,
    }),
    [orders, lines, alerts, resolved, mission, messages, copilotOpen, commandOpen, activityLog, ask, rebalance, moveOrder, resolveBottleneck, dismissAlert, applyActionPlan, log],
  );

  return <FactoryContext.Provider value={value}>{children}</FactoryContext.Provider>;
}

export function useFactory() {
  const ctx = useContext(FactoryContext);
  if (!ctx) throw new Error("useFactory must be used inside FactoryProvider");
  return ctx;
}
