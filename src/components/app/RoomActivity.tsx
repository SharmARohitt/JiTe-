import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatRelativeTime, initialsFromName } from "@/lib/jite-utils";
import { Activity } from "lucide-react";
import { EmptyState } from "./EmptyState";

const EVENT_LABEL: Record<string, string> = {
  // DB trigger event_type values
  "task.created": "created a task",
  "task.completed": "completed a task",
  "task.status_changed": "moved a task",
  "task.assigned": "assigned a task",
  "decision.created": "pinned a decision",
  "room.created": "created a room",
  "member.joined": "joined the workspace",
  // legacy / manual keys kept for safety
  room_created: "created the room",
  message_sent: "sent a message",
  task_created: "created a task",
  task_updated: "updated a task",
  task_status_changed: "moved a task",
  decision_pinned: "pinned a decision",
  member_joined: "joined the workspace",
};

export function RoomActivity({ workspaceId, roomId }: { workspaceId: string; roomId?: string }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["activity", workspaceId, roomId],
    queryFn: async () => {
      let q = supabase
        .from("activity_events")
        .select("*, profiles(full_name, email, avatar_url)")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(80);
      if (roomId) q = q.eq("room_id", roomId);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });

  // Realtime: new activity events appear immediately
  useEffect(() => {
    const channelId = roomId ? `activity-room-${roomId}` : `activity-ws-${workspaceId}`;
    const filter = roomId
      ? {
          event: "INSERT" as const,
          schema: "public" as const,
          table: "activity_events",
          filter: `room_id=eq.${roomId}`,
        }
      : { event: "INSERT" as const, schema: "public" as const, table: "activity_events" };
    const ch = supabase
      .channel(channelId)
      .on("postgres_changes", filter, () => {
        qc.invalidateQueries({ queryKey: ["activity", workspaceId, roomId] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [workspaceId, roomId, qc]);

  if (!data) return <div className="p-8 text-center text-zinc-500">Loading…</div>;
  if (data.length === 0)
    return (
      <EmptyState
        icon={Activity}
        title="No activity yet"
        description="Everything that happens here will appear on this timeline."
      />
    );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <ol className="relative border-l border-zinc-800 pl-6 space-y-4">
        {data.map((e) => {
          const name = e.profiles?.full_name || e.profiles?.email || "Someone";
          return (
            <li key={e.id} className="relative">
              <div className="absolute -left-[30px] top-1.5 size-6 rounded-full bg-zinc-900 border border-zinc-800 grid place-items-center text-[10px] text-zinc-300">
                {initialsFromName(name)}
              </div>
              <div className="text-sm text-zinc-300">
                <span className="text-zinc-100 font-medium">{name}</span>{" "}
                <span className="text-zinc-500">
                  {EVENT_LABEL[e.event_type] ??
                    e.event_type.replaceAll(".", " ").replaceAll("_", " ")}
                </span>
              </div>
              <div className="text-[11px] text-zinc-600 mt-0.5">
                {formatRelativeTime(e.created_at)}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
