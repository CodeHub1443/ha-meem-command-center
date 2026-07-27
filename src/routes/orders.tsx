import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpDown, Search } from "lucide-react";
import { useFactory } from "@/lib/factory-store";
import { fmt, type Order } from "@/lib/hameem-data";
import { Bar, HealthBadge, Metric, SectionHeader } from "@/components/hameem/primitives";
import { OrderDetailDialog } from "@/components/hameem/OrderDetailDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Today's Orders — Ha-Meem OS Mission Board" },
      {
        name: "description",
        content:
          "Live mission board of Ha-Meem buyer orders: Nike, H&M, Zara, Puma, Levi's and C&A styles with progress, stage and shipment risk.",
      },
      { property: "og:title", content: "Today's Orders — Ha-Meem OS" },
      { property: "og:description", content: "Every buyer order as a live production mission card." },
    ],
  }),
  component: OrdersPage,
});

const PAGE = 6;

function OrdersPage() {
  const { orders } = useFactory();
  const [view, setView] = useState("board");
  const [q, setQ] = useState("");
  const [buyer, setBuyer] = useState("all");
  const [sort, setSort] = useState<{ key: keyof Order; dir: 1 | -1 }>({ key: "progress", dir: -1 });
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<Order | null>(null);

  const buyers = useMemo(() => Array.from(new Set(orders.map((o) => o.buyer))), [orders]);

  const filtered = useMemo(() => {
    const list = orders.filter(
      (o) =>
        (buyer === "all" || o.buyer === buyer) &&
        (q === "" ||
          [o.id, o.buyer, o.style, o.product, o.po].join(" ").toLowerCase().includes(q.toLowerCase())),
    );
    return [...list].sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * sort.dir;
      return String(av).localeCompare(String(bv)) * sort.dir;
    });
  }, [orders, buyer, q, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const paged = filtered.slice(page * PAGE, page * PAGE + PAGE);

  const totalTarget = orders.reduce((s, o) => s + o.todayTarget, 0);
  const totalDone = orders.reduce((s, o) => s + o.todayDone, 0);

  const th = (key: keyof Order, label: string) => (
    <TableHead>
      <button
        className="flex items-center gap-1 text-xs hover:text-foreground"
        onClick={() => setSort((s) => ({ key, dir: s.key === key && s.dir === -1 ? 1 : -1 }))}
      >
        {label} <ArrowUpDown className="h-3 w-3" />
      </button>
    </TableHead>
  );

  return (
    <div className="space-y-5 pb-10">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Live Orders" value={orders.length} sub={`${buyers.length} buyers`} />
        <Metric label="Today Target" value={fmt(totalTarget)} sub="pcs across tracked styles" />
        <Metric label="Today Completed" value={fmt(totalDone)} sub={`${Math.round((totalDone / totalTarget) * 100)}% of target`} tone="ai" />
        <Metric label="Exposed Shipments" value={orders.filter((o) => o.health === "risk").length} sub="vessel cut-off risk" tone="crit" />
      </div>

      <SectionHeader
        eyebrow="Today's Production Mission"
        title="Buyer order command board"
        action={
          <Tabs value={view} onValueChange={setView}>
            <TabsList className="bg-surface-2">
              <TabsTrigger value="board">Board</TabsTrigger>
              <TabsTrigger value="table">Table</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Search order, style, PO…"
            className="w-64 border-hairline bg-surface-2 pl-8"
          />
        </div>
        <Select
          value={buyer}
          onValueChange={(v) => {
            setBuyer(v);
            setPage(0);
          }}
        >
          <SelectTrigger className="w-44 border-hairline bg-surface-2">
            <SelectValue placeholder="Buyer" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All buyers</SelectItem>
            {buyers.map((b) => (
              <SelectItem key={b} value={b}>{b}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="label-mono ml-auto">{filtered.length} orders matched</span>
      </div>

      {view === "board" ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((o) => (
            <button key={o.id} onClick={() => setSelected(o)} className="panel panel-hover p-4 text-left">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display text-base font-semibold">{o.buyer}</div>
                  <div className="label-mono">{o.style}</div>
                </div>
                <HealthBadge status={o.health} />
              </div>
              <div className="mt-2 text-[13px] text-muted-foreground">{o.product}</div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div>
                  <div className="numeric text-base">{fmt(o.qty)}</div>
                  <div className="label-mono">pcs</div>
                </div>
                <div>
                  <div className="numeric text-base text-primary">{o.progress}%</div>
                  <div className="label-mono">done</div>
                </div>
                <div>
                  <div className="numeric text-base">{o.stage}</div>
                  <div className="label-mono">stage</div>
                </div>
              </div>
              <div className="mt-3">
                <Bar value={o.progress} tone={o.health === "risk" ? "crit" : o.health === "behind" ? "warn" : "ok"} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                <span>{o.po} · {o.factory}</span>
                <span>Ship {o.ship}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="panel overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {th("id", "Order")}
                {th("buyer", "Buyer")}
                {th("style", "Style")}
                {th("qty", "Qty")}
                {th("progress", "Progress")}
                {th("stage", "Stage")}
                {th("ship", "Ship")}
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((o) => (
                <TableRow key={o.id} className="cursor-pointer" onClick={() => setSelected(o)}>
                  <TableCell className="font-mono text-xs">{o.id}</TableCell>
                  <TableCell>{o.buyer}</TableCell>
                  <TableCell className="text-muted-foreground">{o.style}</TableCell>
                  <TableCell className="numeric">{fmt(o.qty)}</TableCell>
                  <TableCell className="w-40">
                    <div className="flex items-center gap-2">
                      <Bar value={o.progress} />
                      <span className="numeric text-xs">{o.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{o.stage}</TableCell>
                  <TableCell>{o.ship}</TableCell>
                  <TableCell><HealthBadge status={o.health} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between border-t border-hairline p-3">
            <span className="label-mono">Page {page + 1} of {pages}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button size="sm" variant="secondary" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      <OrderDetailDialog order={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
