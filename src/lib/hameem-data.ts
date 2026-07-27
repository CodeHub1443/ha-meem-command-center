export type Health = "healthy" | "ahead" | "behind" | "risk";
export type Stage = "Cutting" | "Sewing" | "Washing" | "Finishing" | "Packing";

export const STAGES: Stage[] = ["Cutting", "Sewing", "Washing", "Finishing", "Packing"];

export const FACTORIES = [
  { id: "AP", name: "Apparel Village", location: "Ashulia, Dhaka", lines: 24 },
  { id: "RF", name: "Refat Garments", location: "Gazipur", lines: 18 },
  { id: "NX", name: "Next Sweater", location: "Tongi", lines: 12 },
  { id: "DW", name: "Denim Washing Unit", location: "Ashulia, Dhaka", lines: 8 },
];

export interface Order {
  id: string;
  buyer: string;
  style: string;
  product: string;
  qty: number;
  produced: number;
  todayTarget: number;
  todayDone: number;
  progress: number;
  stage: Stage;
  health: Health;
  ship: string;
  factory: string;
  lines: string[];
  po: string;
  note: string;
}

const rawOrders: Array<[string, string, string, string, number, number, Stage, Health, string, string, string, string]> = [
  ["ORD-4471", "Nike", "NK-2487", "Tech Fleece Jogger", 42000, 91, "Sewing", "healthy", "18 Aug", "AP", "PO-99231", "Running 2.1% above plan on Line 04."],
  ["ORD-4472", "H&M", "HM-932", "Basic Crew Tee", 68000, 63, "Sewing", "behind", "12 Aug", "AP", "PO-77410", "Line 18 short 12 operators since 10:00."],
  ["ORD-4473", "Zara", "ZR-1180", "Slim Denim 512", 25500, 47, "Washing", "risk", "09 Aug", "DW", "PO-51002", "Wash drum WD-03 breakdown risk within 6h."],
  ["ORD-4474", "Puma", "PM-6620", "Performance Short", 31000, 78, "Finishing", "ahead", "21 Aug", "RF", "PO-64188", "Finishing 4h ahead, can absorb Zara overflow."],
  ["ORD-4475", "Levi's", "LV-501B", "501 Original Straight", 54000, 55, "Sewing", "healthy", "26 Aug", "DW", "PO-30877", "DHU steady at 2.1."],
  ["ORD-4476", "C&A", "CA-2210", "Kids Chino Pant", 19800, 88, "Packing", "healthy", "08 Aug", "RF", "PO-41290", "Carton supply confirmed to 20:00."],
  ["ORD-4477", "Nike", "NK-2502", "Dri-FIT Polo", 36500, 34, "Cutting", "healthy", "02 Sep", "AP", "PO-99244", "Fabric inspection cleared 96% of lot."],
  ["ORD-4478", "H&M", "HM-948", "Oversized Hoodie", 22400, 71, "Finishing", "risk", "11 Aug", "NX", "PO-77455", "Packing queue congestion projected after 18:00."],
  ["ORD-4479", "Zara", "ZR-1204", "Poplin Shirt", 28900, 82, "Packing", "healthy", "14 Aug", "RF", "PO-51044", "On plan."],
  ["ORD-4480", "Levi's", "LV-724", "High Rise Straight", 17200, 26, "Cutting", "behind", "29 Aug", "DW", "PO-30902", "Denim roll delivery delayed 3h from bonded warehouse."],
  ["ORD-4481", "Puma", "PM-6701", "Track Jacket", 26400, 59, "Sewing", "healthy", "23 Aug", "RF", "PO-64203", "On plan."],
  ["ORD-4482", "C&A", "CA-2288", "Ladies Blouse", 15600, 44, "Sewing", "healthy", "27 Aug", "NX", "PO-41333", "New style, learning curve at 68%."],
];

export const ORDERS: Order[] = rawOrders.map(
  ([id, buyer, style, product, qty, progress, stage, health, ship, factory, po, note], i) => {
    const todayTarget = Math.round((qty / 22 / 100) * 100) * 10 + 800;
    const ratio = health === "ahead" ? 1.04 : health === "healthy" ? 0.99 : health === "behind" ? 0.82 : 0.71;
    return {
      id,
      buyer,
      style,
      product,
      qty,
      produced: Math.round((qty * progress) / 100),
      todayTarget,
      todayDone: Math.round(todayTarget * ratio * 0.68),
      progress,
      stage,
      health,
      ship,
      factory,
      po,
      note,
      lines: [`L-${String(((i * 3) % 22) + 1).padStart(2, "0")}`, `L-${String(((i * 3) % 22) + 2).padStart(2, "0")}`],
    };
  },
);

export interface Line {
  id: string;
  name: string;
  factory: string;
  supervisor: string;
  order: string;
  buyer: string;
  hourly: number;
  targetHourly: number;
  efficiency: number;
  dhu: number;
  operators: number;
  requiredOperators: number;
  machines: number;
  machinesDown: number;
  shiftProgress: number;
  eta: string;
  status: Health;
  recommendation: string;
}

const supervisors = [
  "Md. Shahjahan Ali", "Rokeya Begum", "Abdul Karim", "Nasrin Akter", "Jamal Uddin",
  "Shirin Sultana", "Rafiqul Islam", "Morsheda Khatun", "Tanvir Hasan", "Hasina Parvin",
  "Selim Reza", "Ayesha Siddika", "Mizanur Rahman", "Ruma Akter", "Kamrul Hasan",
  "Fatema Khatun", "Anwar Hossain", "Shilpi Rani", "Delwar Hossain", "Nazma Begum",
  "Sohel Rana", "Rehana Parvin", "Ibrahim Khalil", "Sumaiya Islam",
];

export const LINES: Line[] = Array.from({ length: 24 }, (_, i) => {
  const n = i + 1;
  const id = `L-${String(n).padStart(2, "0")}`;
  const order = ORDERS[i % ORDERS.length];
  const seed = (n * 37) % 100;
  let status: Health = "healthy";
  if (n === 18) status = "risk";
  else if (n === 12 || n === 21) status = "behind";
  else if (n === 4 || n === 9 || n === 16) status = "ahead";
  const eff =
    status === "risk" ? 61 + (seed % 5) : status === "behind" ? 71 + (seed % 6) : status === "ahead" ? 92 + (seed % 5) : 82 + (seed % 8);
  const required = 58 + (seed % 12);
  return {
    id,
    name: `Line ${String(n).padStart(2, "0")}`,
    factory: FACTORIES[i % 4].id,
    supervisor: supervisors[i],
    order: order.id,
    buyer: order.buyer,
    hourly: Math.round(((eff / 100) * 120 * 10) / 10),
    targetHourly: 120,
    efficiency: eff,
    dhu: Number((1.1 + (seed % 30) / 10).toFixed(1)),
    operators: status === "risk" ? required - 12 : status === "behind" ? required - 5 : required + (n % 3),
    requiredOperators: required,
    machines: 62 + (seed % 9),
    machinesDown: status === "risk" ? 3 : status === "behind" ? 2 : n % 4 === 0 ? 1 : 0,
    shiftProgress: 54 + (seed % 24),
    eta: `${16 + (n % 5)}:${n % 2 ? "30" : "00"}`,
    status,
    recommendation:
      status === "risk"
        ? "Transfer 12 operators from Line 07 and re-sequence the collar operation to recover 5.3% efficiency."
        : status === "behind"
          ? "Rebalance bottleneck at sleeve attach; add 3 helpers to recover 1,150 pcs by shift end."
          : status === "ahead"
            ? "Spare capacity available — absorb 2,400 pcs from at-risk orders."
            : "Hold current balance. Monitor needle change frequency at station 14.",
  };
});

export interface Bottleneck {
  id: string;
  title: string;
  type: string;
  line: string;
  severity: "critical" | "high" | "medium";
  impact: string;
  detected: string;
  rootCause: string;
  actions: string[];
}

export const BOTTLENECKS: Bottleneck[] = [
  {
    id: "BN-01", title: "Operator Shortage — Line 18", type: "Workforce", line: "L-18", severity: "critical",
    impact: "-2,340 pcs projected by 22:00", detected: "10:12",
    rootCause: "12 operators absent (unplanned). Sewing balance broken at sleeve attach and side seam; WIP piling at station 9.",
    actions: ["Move 12 operators from Line 07", "Extend overtime 1.5h", "Re-sequence sleeve attach"],
  },
  {
    id: "BN-02", title: "Packing Capacity Constraint", type: "Capacity", line: "PACK-A", severity: "critical",
    impact: "-1,180 pcs shippable after 18:00", detected: "11:47",
    rootCause: "Three orders converge on Packing Hall A between 18:00–21:00 while carton feed rate is capped at 4,200 pcs/h.",
    actions: ["Open Packing Hall B", "Shift H&M HM-948 to night slot", "Pre-stage cartons"],
  },
  {
    id: "BN-03", title: "Wash Drum WD-03 Temperature Drift", type: "Machine", line: "DW-03", severity: "high",
    impact: "Zara ZR-1180 wash cycle +40 min", detected: "09:33",
    rootCause: "Heating element drawing 14% above nominal; predicted failure window in 6 hours.",
    actions: ["Schedule preventive maintenance", "Divert lot to WD-05", "Notify wash supervisor"],
  },
  {
    id: "BN-04", title: "Needle Breakage Trend — Line 12", type: "Quality", line: "L-12", severity: "high",
    impact: "DHU trending +0.8 in 3 hours", detected: "12:05",
    rootCause: "Needle change interval exceeded on 6 machines; heavy denim ply causing deflection.",
    actions: ["Force needle change cycle", "Reduce ply height to 42", "Audit 60 pcs"],
  },
  {
    id: "BN-05", title: "Fabric Delivery Delay — Bonded Warehouse", type: "Material", line: "WH-01", severity: "medium",
    impact: "Levi's LV-724 cutting start +3h", detected: "07:55",
    rootCause: "Customs release of 4 denim rolls pending; inspection queue at 82% congestion.",
    actions: ["Escalate customs release", "Start cutting on partial lot", "Re-plan cutting sequence"],
  },
];

export interface Alert {
  id: string;
  title: string;
  detail: string;
  level: "critical" | "warning" | "info";
  time: string;
}

export const ALERTS: Alert[] = [
  { id: "AL-1", title: "Shipment at Risk", detail: "Zara ZR-1180 — 09 Aug vessel cut-off, 47% complete", level: "critical", time: "12:41" },
  { id: "AL-2", title: "Operator Shortage", detail: "Line 18 running 12 operators below balance", level: "critical", time: "10:12" },
  { id: "AL-3", title: "Needle Breakage Trend", detail: "Line 12 — 9 breakages/hour vs 3 baseline", level: "warning", time: "12:05" },
  { id: "AL-4", title: "Machine Temperature", detail: "Wash drum WD-03 at 94°C, threshold 88°C", level: "warning", time: "11:20" },
  { id: "AL-5", title: "Buyer Priority Change", detail: "H&M requested HM-932 pull-forward by 2 days", level: "warning", time: "09:02" },
  { id: "AL-6", title: "Late Material Arrival", detail: "4 denim rolls held in customs, ETA 15:30", level: "info", time: "07:55" },
];

export const HOURLY_FORECAST = [
  { hour: "08:00", actual: 8200, plan: 8000, predicted: 8200, confidence: 100, deviation: 200 },
  { hour: "09:00", actual: 8650, plan: 8600, predicted: 8650, confidence: 100, deviation: 50 },
  { hour: "10:00", actual: 8410, plan: 8800, predicted: 8410, confidence: 100, deviation: -390 },
  { hour: "11:00", actual: 8720, plan: 8800, predicted: 8720, confidence: 100, deviation: -80 },
  { hour: "12:00", actual: 7150, plan: 7200, predicted: 7150, confidence: 100, deviation: -50 },
  { hour: "13:00", actual: 8900, plan: 8800, predicted: 8900, confidence: 100, deviation: 100 },
  { hour: "14:00", actual: null, plan: 8800, predicted: 8180, confidence: 94, deviation: -620 },
  { hour: "15:00", actual: null, plan: 8800, predicted: 8240, confidence: 92, deviation: -560 },
  { hour: "16:00", actual: null, plan: 8800, predicted: 8600, confidence: 90, deviation: -200 },
  { hour: "17:00", actual: null, plan: 8800, predicted: 8710, confidence: 88, deviation: -90 },
  { hour: "18:00", actual: null, plan: 8600, predicted: 8050, confidence: 85, deviation: -550 },
  { hour: "19:00", actual: null, plan: 8600, predicted: 8300, confidence: 83, deviation: -300 },
  { hour: "20:00", actual: null, plan: 8400, predicted: 8390, confidence: 81, deviation: -10 },
  { hour: "21:00", actual: null, plan: 8400, predicted: 8420, confidence: 78, deviation: 20 },
  { hour: "22:00", actual: null, plan: 8200, predicted: 8250, confidence: 74, deviation: 50 },
];

export const SHIFTS = [
  { shift: "Morning", window: "06:00 – 14:00", output: 49030, target: 50200, efficiency: 87, dhu: 2.1, operators: 4820 },
  { shift: "Afternoon", window: "14:00 – 22:00", output: 47420, target: 49800, efficiency: 82, dhu: 2.6, operators: 4610 },
  { shift: "Night", window: "22:00 – 06:00", output: 41180, target: 42500, efficiency: 79, dhu: 3.1, operators: 3240 },
];

export const DEFECTS = [
  { type: "Broken Stitch", count: 412, trend: 8, line: "L-12" },
  { type: "Skip Stitch", count: 388, trend: -4, line: "L-18" },
  { type: "Uneven Hem", count: 301, trend: 3, line: "L-05" },
  { type: "Oil Spot", count: 264, trend: 12, line: "L-21" },
  { type: "Measurement Deviation", count: 208, trend: -9, line: "L-09" },
  { type: "Shade Variation", count: 176, trend: 5, line: "DW-03" },
  { type: "Loose Thread", count: 154, trend: -2, line: "L-16" },
];

export const DHU_TREND = [
  { day: "Mon", dhu: 2.8, rework: 3.4 },
  { day: "Tue", dhu: 2.6, rework: 3.1 },
  { day: "Wed", dhu: 2.9, rework: 3.6 },
  { day: "Thu", dhu: 2.4, rework: 2.9 },
  { day: "Fri", dhu: 2.2, rework: 2.6 },
  { day: "Sat", dhu: 2.5, rework: 3.0 },
  { day: "Today", dhu: 2.3, rework: 2.8 },
];

export interface Machine {
  id: string;
  model: string;
  line: string;
  status: "running" | "idle" | "maintenance" | "breakdown";
  rul: number;
  failureRisk: number;
  lastService: string;
  hours: number;
}

const machineModels = [
  "Juki DDL-9000C", "Brother S-7300A", "Juki MO-6700DA", "Pegasus M900",
  "Kansai Special DFB-1404", "Yamato VF2500", "Tonello G1 Wash", "Ramsons Tumble Dryer",
];

export const MACHINES: Machine[] = Array.from({ length: 28 }, (_, i) => {
  const seed = (i * 53) % 100;
  const status: Machine["status"] =
    i % 11 === 3 ? "breakdown" : i % 7 === 2 ? "maintenance" : i % 5 === 4 ? "idle" : "running";
  return {
    id: `MC-${String(1200 + i * 7)}`,
    model: machineModels[i % machineModels.length],
    line: LINES[i % LINES.length].id,
    status,
    rul: status === "breakdown" ? 0 : 40 + (seed % 700),
    failureRisk: status === "breakdown" ? 100 : status === "maintenance" ? 62 : 4 + (seed % 40),
    lastService: `${2 + (seed % 26)} Jul 2025`,
    hours: 3200 + seed * 41,
  };
});

export const MATERIALS = [
  { name: "Denim 12oz Indigo", type: "Fabric", stock: 48200, unit: "yds", consumption: 5400, waste: 3.2, hours: 8.9 },
  { name: "Cotton Jersey 180gsm", type: "Fabric", stock: 92400, unit: "yds", consumption: 7100, waste: 2.4, hours: 13.0 },
  { name: "Poly Fleece 320gsm", type: "Fabric", stock: 21600, unit: "yds", consumption: 3900, waste: 4.1, hours: 5.5 },
  { name: "YKK Zipper #5", type: "Accessories", stock: 128000, unit: "pcs", consumption: 14200, waste: 0.8, hours: 9.0 },
  { name: "Woven Care Label", type: "Accessories", stock: 264000, unit: "pcs", consumption: 21000, waste: 0.4, hours: 12.6 },
  { name: "Coats Astra 120 Thread", type: "Thread", stock: 8600, unit: "cones", consumption: 940, waste: 1.9, hours: 9.1 },
  { name: "Export Carton 5-ply", type: "Packaging", stock: 14200, unit: "pcs", consumption: 2600, waste: 0.6, hours: 5.5 },
  { name: "Poly Bag LDPE", type: "Packaging", stock: 186000, unit: "pcs", consumption: 22400, waste: 1.1, hours: 8.3 },
];

export const WIP = [
  { stage: "Bonded Warehouse", wip: 128400, capacity: 160000, congestion: 80, note: "4 denim rolls held in customs" },
  { stage: "Fabric Inspection", wip: 74200, capacity: 90000, congestion: 82, note: "Inspection queue building" },
  { stage: "Cutting", wip: 61800, capacity: 96000, congestion: 64, note: "Normal flow" },
  { stage: "Sewing", wip: 154900, capacity: 172000, congestion: 90, note: "Line 18 WIP pile at station 9" },
  { stage: "Washing", wip: 38200, capacity: 62000, congestion: 62, note: "WD-03 offline risk" },
  { stage: "Finishing", wip: 44100, capacity: 88000, congestion: 50, note: "Spare capacity" },
  { stage: "Packing", wip: 71300, capacity: 78000, congestion: 91, note: "Constrained after 18:00" },
];

export const MISSION = {
  orders: 48,
  target: 192500,
  predicted: 189870,
  success: 98.2,
  atRisk: 3,
  bottlenecks: 2,
  confidence: 94,
  shift: "Shift A — Morning",
  date: "Monday, 27 July 2026",
};

export const BRIEFING =
  "Good Morning. Production is expected to achieve 98.2% of today's target across 48 live orders. Three orders require immediate attention: Zara ZR-1180 is 47% complete against a 09 Aug cut-off, H&M HM-932 is running 12 operators short on Line 18, and Levi's LV-724 cutting start is delayed 3 hours by a bonded warehouse customs hold. Line 18 is projected to miss output after 2 PM due to operator shortage. Packing capacity will become constrained after 6 PM when three orders converge on Hall A. Recommended actions are ready.";

export const ACTION_PLAN = [
  { id: "AP-1", title: "Move 12 operators Line 07 → Line 18", gain: "+5.3% efficiency", pcs: "+2,340 pcs", owner: "Rafiqul Islam" },
  { id: "AP-2", title: "Open Packing Hall B from 17:30", gain: "+1,180 pcs shippable", pcs: "Unblocks 3 orders", owner: "Nasrin Akter" },
  { id: "AP-3", title: "Divert Zara wash lot to drum WD-05", gain: "Avoids 6h stoppage", pcs: "Protects 09 Aug ship", owner: "Jamal Uddin" },
  { id: "AP-4", title: "Force needle change cycle on Line 12", gain: "-0.8 DHU", pcs: "Prevents 420 rework", owner: "Selim Reza" },
];

export const BUYER_COLORS: Record<string, string> = {
  Nike: "chart-1",
  "H&M": "chart-4",
  Zara: "chart-5",
  Puma: "chart-2",
  "Levi's": "chart-3",
  "C&A": "chart-1",
};

export const healthLabel: Record<Health, string> = {
  healthy: "Healthy",
  ahead: "Ahead",
  behind: "Behind Schedule",
  risk: "At Risk",
};

export function fmt(n: number) {
  return n.toLocaleString("en-US");
}
