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
  const { data: ws, isLoading } = useWorkspace(slug);

  useEffect(() => {
    if (!isLoading && !ws) navigate({ to: "/app" });
  }, [isLoading, ws, navigate]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-black text-zinc-100">
        <AppSidebar slug={slug} />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 border-b border-zinc-900 flex items-center px-3 gap-2 bg-zinc-950/60 backdrop-blur">
            <SidebarTrigger className="text-zinc-400 hover:text-zinc-100" />
            <div className="text-xs text-zinc-500">{ws?.name}</div>
            <div className="flex-1" />
            <button
              onClick={() => {
                const evt = new KeyboardEvent("keydown", {
                  key: "k",
                  metaKey: true,
                  bubbles: true,
                });
                document.dispatchEvent(evt);
              }}
              className="hidden sm:flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-200 border border-zinc-800 rounded-md px-2 py-1"
            >
              <Search className="size-3.5" /> Search{" "}
              <kbd className="ml-2 text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded">⌘K</kbd>
            </button>
            <NotificationBell />
          </header>
          <main className="flex-1 min-h-0 overflow-hidden">
            <Outlet />
          </main>
        </div>
        {ws && <CommandPalette workspaceId={ws.id} slug={slug} />}
      </div>
    </SidebarProvider>
  );
}
