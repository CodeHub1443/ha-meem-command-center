import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useFactory, type CopilotAction } from "@/lib/factory-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const suggested = [
  "Can today's target be achieved?",
  "Optimize Line 12.",
  "Rebalance operators.",
  "Predict bottlenecks.",
  "Which shipment is at risk?",
  "What should I prioritize?",
  "Reduce DHU.",
  "Increase hourly output.",
  "Generate shift briefing.",
];

export function useCopilotActions() {
  const navigate = useNavigate();
  const { rebalance, log } = useFactory();

  return (a: CopilotAction) => {
    switch (a.kind) {
      case "navigate":
        navigate({ to: a.payload ?? "/" });
        break;
      case "rebalance":
        rebalance("L-07", "L-18", 12);
        break;
      case "notify":
        toast.success("Notification dispatched", { description: `Sent to ${a.payload ?? "floor supervisors"}` });
        log(`Notified ${a.payload ?? "supervisors"}`);
        break;
      case "schedule":
        toast.success("Recovery schedule generated", { description: "18 line-hours re-sequenced across 3 factories" });
        log("Recovery schedule generated");
        break;
      case "open-line":
        navigate({ to: "/lines" });
        toast.info(`${a.payload} opened on the line board`);
        break;
      case "open-order":
        navigate({ to: "/orders" });
        toast.info(`${a.payload} opened on the mission board`);
        break;
    }
  };
}

export function CopilotPanel({ embedded = false }: { embedded?: boolean }) {
  const { messages, ask } = useFactory();
  const [input, setInput] = useState("");
  const run = useCopilotActions();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = (text: string) => {
    if (!text.trim()) return;
    ask(text);
    setInput("");
  };

  return (
    <div className={cn("flex h-full flex-col bg-surface", !embedded && "border-l border-hairline")}>
      <div className="command-surface flex items-center gap-2.5 border-b border-hairline px-4 py-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/40 bg-primary/15">
          <Sparkles className="h-4 w-4 text-primary" strokeWidth={1.6} />
        </div>
        <div className="leading-tight">
          <div className="font-display text-sm font-semibold">Production AI</div>
          <div className="label-mono text-[9px]">Factory planner · live</div>
        </div>
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-signal-ok pulse-dot" />
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {messages.map((m) => (
          <div key={m.id} className={cn("flex flex-col gap-2", m.role === "user" && "items-end")}>
            <div
              className={cn(
                "max-w-[92%] rounded-lg px-3 py-2.5 text-[13px] leading-relaxed",
                m.role === "user"
                  ? "bg-primary/15 text-foreground"
                  : "ai-surface border border-hairline bg-surface-2 text-foreground/90",
              )}
            >
              {m.pending ? <TypingDots /> : m.text}
            </div>
            {m.actions && !m.pending && (
              <div className="flex max-w-[92%] flex-wrap gap-1.5">
                {m.actions.map((a) => (
                  <button
                    key={a.label}
                    onClick={() => run(a)}
                    className="inline-flex items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-primary/20"
                  >
                    {a.label}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="border-t border-hairline p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {suggested.slice(0, embedded ? 9 : 5).map((s) => (
            <button
              key={s}
              onClick={() => submit(s)}
              className="rounded-full border border-hairline bg-surface-2 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="flex items-center gap-2 rounded-md border border-hairline bg-surface-2 px-3 py-2 focus-within:border-primary/50"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Production AI…"
            className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
          <Button type="submit" size="icon" className="h-7 w-7 shrink-0">
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-primary"
          style={{ animation: `hm-pulse 1.2s ease-in-out ${i * 0.18}s infinite` }}
        />
      ))}
    </span>
  );
}
