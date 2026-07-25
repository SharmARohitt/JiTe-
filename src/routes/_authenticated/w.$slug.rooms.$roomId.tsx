import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { RoomChat } from "@/components/app/RoomChat";
import { RoomBoard } from "@/components/app/RoomBoard";
import { RoomActivity } from "@/components/app/RoomActivity";
import { RoomDecisions } from "@/components/app/RoomDecisions";
import { RoomFiles } from "@/components/app/RoomFiles";
import { Hash, MessageSquare, KanbanSquare, Activity, Pin, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/w/$slug/rooms/$roomId")({
  component: RoomPage,
});

const TABS = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "board", label: "Board", icon: KanbanSquare },
  { id: "decisions", label: "Decisions", icon: Pin },
  { id: "files", label: "Files", icon: Paperclip },
  { id: "activity", label: "Activity", icon: Activity },
] as const;

type TabId = (typeof TABS)[number]["id"];

function RoomPage() {
  const { slug, roomId } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: members } = useWorkspaceMembers(ws?.id);
  const [tab, setTab] = useState<TabId>("chat");

  const { data: room } = useQuery({
    queryKey: ["room", roomId],
    queryFn: async () => {
      const { data } = await supabase.from("rooms").select("*").eq("id", roomId).maybeSingle();
      return data;
    },
  });

  if (!ws || !room)
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-zinc-600">
          <span className="size-4 rounded-full border-2 border-zinc-700 border-t-zinc-400 animate-spin" />
          Loading room…
        </div>
      </div>
    );

  return (
    <div className="h-full flex flex-col">
      {/* Room header + tab bar */}
      <div
        className="border-b px-5 pt-4 pb-0 shrink-0"
        style={{ borderColor: "oklch(0.20 0.005 265)" }}
      >
        {/* Room title */}
        <div className="flex items-center gap-2 mb-3">
          <div
            className="size-7 rounded-lg flex items-center justify-center"
            style={{ background: "oklch(0.16 0.005 265)" }}
          >
            <Hash className="size-3.5 text-zinc-400" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-zinc-100 leading-none">{room.name}</h1>
            {room.description && (
              <p className="text-[11px] text-zinc-600 mt-0.5 leading-none">{room.description}</p>
            )}
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex items-center gap-0.5">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-md transition-colors relative",
                  active
                    ? "text-zinc-100 bg-white/[0.05] after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:bg-zinc-300 after:rounded-full"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03]",
                )}
              >
                <t.icon className="size-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {tab === "chat" && (
          <RoomChat workspaceId={ws.id} roomId={roomId} members={members ?? []} />
        )}
        {tab === "board" && (
          <RoomBoard workspaceId={ws.id} roomId={roomId} members={members ?? []} />
        )}
        {tab === "decisions" && (
          <div className="h-full overflow-y-auto">
            <RoomDecisions workspaceId={ws.id} roomId={roomId} />
          </div>
        )}
        {tab === "files" && (
          <div className="h-full overflow-y-auto">
            <RoomFiles workspaceId={ws.id} roomId={roomId} />
          </div>
        )}
        {tab === "activity" && (
          <div className="h-full overflow-y-auto">
            <RoomActivity workspaceId={ws.id} roomId={roomId} />
          </div>
        )}
      </div>
    </div>
  );
}
