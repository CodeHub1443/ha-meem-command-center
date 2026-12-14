# Ha-Meem OS — AI Production Command Center

The production director's view of Ha-Meem OS: today's mission across factories, lines and orders.

<!-- TODO: add docs/screenshot.png (1440x900) -->

> **Demo · simulated data.** Figures, names, orders and events in this app are simulated. Brand names are illustrative and are not client data.

## Design notes

- Mission-first home: target, predicted output, orders at risk and critical bottlenecks, with a generated morning briefing.
- Action-oriented AI briefing: View Action Plan / Solve Automatically / Ignore.
- WIP heatmap from bonded warehouse to packing, coloured by congestion against capacity.
- Deep operational routes: lines, balancing, bottlenecks, execution board, machines, materials, quality, forecast and planner.

## Stack

TanStack Start (React, SSR) · TypeScript · Tailwind CSS · Radix UI · Recharts. Deploys to Vercel through Nitro.

## Run locally

```bash
bun install
bun run dev      # development server
bun run build    # production build to .vercel/output
```

## Structure

- `src/routes/`: balancing, bottlenecks, execution, forecast, index, lines, machines, materials, orders, planner, quality, reports, settings, twin
- `src/components/`: UI and views
- `src/server.ts`: SSR entry with error handling

---

Built by **Tanvir Tabassum** · [TDI (The Data Island)](https://www.thedataisland.com/) · [tanvir.cc](https://tanvir.cc)
All rights reserved.
