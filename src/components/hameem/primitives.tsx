import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Health } from "@/lib/hameem-data";

export const healthClasses: Record<Health, { dot: string; text: string; bg: string; border: string; label: string }> = {
  healthy: { dot: "bg-signal-ok", text: "text-signal-ok", bg: "bg-signal-ok/10", border: "border-signal-ok/40", label: "Healthy" },
  ahead: { dot: "bg-primary", text: "text-primary", bg: "bg-primary/10", border: "border-primary/40", label: "Ahead" },
  behind: { dot: "bg-signal-late", text: "text-signal-late", bg: "bg-signal-late/10", border: "border-signal-late/40", label: "Behind Schedule" },
  risk: { dot: "bg-signal-crit", text: "text-signal-crit", bg: "bg-signal-crit/10", border: "border-signal-crit/40", label: "At Risk" },
};

export function StatusDot({ status, pulse }: { status: Health; pulse?: boolean }) {
  return (
    <span className="relative inline-flex h-2 w-2 shrink-0">
      {pulse && <span className={cn("absolute inset-0 rounded-full pulse-dot", healthClasses[status].dot)} />}
      <span className={cn("relative inline-flex h-2 w-2 rounded-full", healthClasses[status].dot)} />
    </span>
  );
}

export function HealthBadge({ status }: { status: Health }) {
  const c = healthClasses[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium", c.bg, c.border, c.text)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", c.dot)} />
      {c.label}
    </span>
  );
}

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);
  const prev = useRef(0);

  useEffect(() => {
    const from = prev.current;
    const start = performance.now();
    const dur = 900;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(from + (value - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
      else prev.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span className={cn("numeric tabular-nums", className)}>
      {display.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <div className="label-mono mb-1.5">{eyebrow}</div>}
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Metric({
  label,
  value,
  sub,
  tone = "default",
  onClick,
  icon,
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "default" | "ai" | "ok" | "warn" | "crit";
  onClick?: () => void;
  icon?: ReactNode;
}) {
  const toneRing = {
    default: "",
    ai: "border-primary/40",
    ok: "border-signal-ok/40",
    warn: "border-signal-late/40",
    crit: "border-signal-crit/40",
  }[tone];
  const toneText = {
    default: "text-foreground",
    ai: "text-primary",
    ok: "text-signal-ok",
    warn: "text-signal-late",
    crit: "text-signal-crit",
  }[tone];

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "panel panel-hover group flex w-full flex-col gap-2 p-4 text-left",
        toneRing,
        !onClick && "cursor-default",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="label-mono">{label}</span>
        {icon && <span className="text-muted-foreground transition-colors group-hover:text-primary">{icon}</span>}
      </div>
      <div className={cn("text-2xl font-semibold leading-none", toneText)}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </button>
  );
}

export function Bar({ value, tone = "ai" }: { value: number; tone?: "ai" | "ok" | "warn" | "crit" }) {
  const bg = { ai: "bg-primary", ok: "bg-signal-ok", warn: "bg-signal-late", crit: "bg-signal-crit" }[tone];
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
      <div className={cn("h-full rounded-full transition-all duration-700", bg)} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}
