import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RoomChat } from "@/components/app/RoomChat";
import { RoomBoard } from "@/components/app/RoomBoard";
import { RoomActivity } from "@/components/app/RoomActivity";
import { RoomDecisions } from "@/components/app/RoomDecisions";
import { RoomFiles } from "@/components/app/RoomFiles";
import { Hash, MessageSquare, KanbanSquare, Activity, Pin, Paperclip } from "lucide-react";

export const Route = createFileRoute("/_authenticated/w/$slug/rooms/$roomId")({
  component: RoomPage,
});

function RoomPage() {
  const { slug, roomId } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: members } = useWorkspaceMembers(ws?.id);
  const [tab, setTab] = useState("chat");

  const { data: room } = useQuery({
    queryKey: ["room", roomId],
    queryFn: async () => {
      const { data } = await supabase.from("rooms").select("*").eq("id", roomId).maybeSingle();
      return data;
    },
  });

  if (!ws || !room) return <div className="p-8 text-center text-zinc-500">Loading…</div>;

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-zinc-900 px-6 pt-4">
        <div className="flex items-center gap-2 text-zinc-100">
          <Hash className="size-4 text-zinc-500" />
          <h1 className="text-lg font-semibold">{room.name}</h1>
        </div>
        {room.description && <p className="text-xs text-zinc-500 mt-1">{room.description}</p>}
        <Tabs value={tab} onValueChange={setTab} className="mt-3">
          <TabsList className="bg-transparent border border-zinc-900 p-0.5">
            <TabsTrigger
              value="chat"
              className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5"
            >
              <MessageSquare className="size-3.5" /> Chat
            </TabsTrigger>
            <TabsTrigger
              value="board"
              className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5"
            >
              <KanbanSquare className="size-3.5" /> Board
            </TabsTrigger>
            <TabsTrigger
              value="decisions"
              className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5"
            >
              <Pin className="size-3.5" /> Decisions
            </TabsTrigger>
            <TabsTrigger
              value="files"
              className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5"
            >
              <Paperclip className="size-3.5" /> Files
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="data-[state=active]:bg-zinc-900 data-[state=active]:text-zinc-100 text-zinc-500 gap-1.5"
            >
              <Activity className="size-3.5" /> Activity
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        {tab === "chat" && <RoomChat workspaceId={ws.id} roomId={roomId} members={members ?? []} />}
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
