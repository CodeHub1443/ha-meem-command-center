import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CopilotPanel } from "./Copilot";
import { CommandBar } from "./CommandBar";
import { useFactory } from "@/lib/factory-store";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export function AppShell({ children }: { children: ReactNode }) {
  const { copilotOpen, setCopilotOpen } = useFactory();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 lg:px-6">{children}</main>
          {copilotOpen && (
            <div className="hidden w-[350px] shrink-0 xl:block">
              <CopilotPanel />
            </div>
          )}
        </div>
      </div>
      <CommandBar />
      {!copilotOpen && (
        <Button
          onClick={() => setCopilotOpen(true)}
          className="fixed bottom-5 right-5 h-11 gap-2 rounded-full shadow-[var(--shadow-glow)]"
        >
          <Sparkles className="h-4 w-4" /> Production AI
        </Button>
      )}
    </div>
  );
}
