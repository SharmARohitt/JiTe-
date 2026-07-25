import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app/AppSidebar";
import { useWorkspace } from "@/hooks/use-workspace";
import { NotificationBell } from "@/components/app/NotificationBell";
import { CommandPalette } from "@/components/app/CommandPalette";
import { Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/w/$slug")({
  component: WorkspaceLayout,
});

function WorkspaceLayout() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const { data: ws, isLoading, isError, failureCount } = useWorkspace(slug);

  useEffect(() => {
    if (!isLoading && isError && failureCount >= 5) {
      navigate({ to: "/app" });
    }
  }, [isLoading, isError, failureCount, navigate]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full" style={{ background: "oklch(0.08 0.004 265)" }}>
        <AppSidebar slug={slug} />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top bar */}
          <header
            className="h-11 flex items-center px-3 gap-2 shrink-0 border-b"
            style={{
              background: "oklch(0.09 0.004 265 / 0.8)",
              backdropFilter: "blur(12px)",
              borderColor: "oklch(0.20 0.005 265)",
            }}
          >
            <SidebarTrigger className="size-7 text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05] rounded-md transition-colors" />

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-600">
              <span className="text-zinc-400 font-medium">{ws?.name}</span>
            </div>

            <div className="flex-1" />

            {/* Search trigger */}
            <button
              onClick={() => {
                document.dispatchEvent(
                  new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }),
                );
              }}
              className="hidden sm:flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-300 border rounded-md px-2.5 py-1.5 transition-colors"
              style={{ borderColor: "oklch(0.22 0.005 265)", background: "oklch(0.12 0.005 265)" }}
            >
              <Search className="size-3.5" />
              <span>Search</span>
              <kbd
                className="text-[10px] px-1.5 py-0.5 rounded font-mono"
                style={{ background: "oklch(0.16 0.005 265)", color: "oklch(0.50 0 0)" }}
              >
                ⌘K
              </kbd>
            </button>

            <NotificationBell />
          </header>

          {/* Page content */}
          <main className="flex-1 min-h-0 overflow-hidden">
            <Outlet />
          </main>
        </div>

        {ws && <CommandPalette workspaceId={ws.id} slug={slug} />}
      </div>
    </SidebarProvider>
  );
}
