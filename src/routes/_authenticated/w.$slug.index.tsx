import { createFileRoute, Link } from "@tanstack/react-router";
import { useWorkspace, useWorkspaceRooms, useWorkspaceMembers } from "@/hooks/use-workspace";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CreateRoomDialog } from "@/components/app/CreateRoomDialog";
import { InviteMemberDialog } from "@/components/app/InviteMemberDialog";
import { Hash, ListChecks, Users, Activity, Plus } from "lucide-react";
import { EmptyState } from "@/components/app/EmptyState";
import { formatRelativeTime, initialsFromName } from "@/lib/jite-utils";

const ACTIVITY_LABEL: Record<string, string> = {
  "task.created": "created a task",
  "task.completed": "completed a task",
  "task.status_changed": "moved a task",
  "task.assigned": "assigned a task",
  "decision.created": "pinned a decision",
  "room.created": "created a room",
  "member.joined": "joined the workspace",
};

export const Route = createFileRoute("/_authenticated/w/$slug/")({
  component: Dashboard,
});

function Dashboard() {
  const { slug } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: rooms } = useWorkspaceRooms(ws?.id);
  const { data: members } = useWorkspaceMembers(ws?.id);
  const qc = useQueryClient();

  const { data: myTasks } = useQuery({
    queryKey: ["dashboard-my-tasks", ws?.id],
    queryFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("tasks")
        .select("id, title, status, priority, due_date, room_id")
        .eq("workspace_id", ws!.id)
        .eq("assignee_id", userData.user!.id)
        .neq("status", "done")
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(5);
      return data ?? [];
    },
    enabled: !!ws?.id,
  });

  const { data: recent } = useQuery({
    queryKey: ["dashboard-activity", ws?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("activity_events")
        .select("*, profiles(full_name, email)")
        .eq("workspace_id", ws!.id)
        .order("created_at", { ascending: false })
        .limit(8);
      return data ?? [];
    },
    enabled: !!ws?.id,
  });

  // Realtime: keep dashboard activity and my-tasks fresh
  useEffect(() => {
    if (!ws?.id) return;
    const ch = supabase
      .channel(`dashboard-${ws.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_events" }, () =>
        qc.invalidateQueries({ queryKey: ["dashboard-activity", ws.id] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        qc.invalidateQueries({ queryKey: ["dashboard-my-tasks", ws.id] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "rooms" }, () =>
        qc.invalidateQueries({ queryKey: ["rooms", ws.id] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "workspace_members" }, () =>
        qc.invalidateQueries({ queryKey: ["members", ws.id] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [ws?.id, qc]);

  if (!ws) return null;

  return (
    <div className="p-6 md:p-10 overflow-y-auto h-full">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">Workspace</div>
            <h1 className="text-3xl font-semibold text-zinc-100 tracking-tight mt-1">{ws.name}</h1>
            <p className="text-sm text-zinc-500 mt-1">
              Command deck — jump into a room, invite your team, or start something new.
            </p>
          </div>
          <InviteMemberDialog workspaceId={ws.id} workspaceName={ws.name} />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <StatCard icon={Hash} label="Rooms" value={rooms?.length ?? 0} />
          <StatCard icon={Users} label="Members" value={members?.length ?? 0} />
          <StatCard icon={ListChecks} label="My open tasks" value={myTasks?.length ?? 0} />
        </div>

        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-zinc-300">Rooms</h2>
            <CreateRoomDialog workspaceId={ws.id} slug={slug} />
          </div>
          {rooms && rooms.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-8">
              <EmptyState
                icon={Hash}
                title="Create your first room"
                description="Rooms are where conversations turn into decisions and tasks."
                action={<CreateRoomDialog workspaceId={ws.id} slug={slug} />}
              />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {rooms?.map((r) => (
                <Link
                  key={r.id}
                  to="/w/$slug/rooms/$roomId"
                  params={{ slug, roomId: r.id }}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/60 hover:bg-zinc-900/60 hover:border-zinc-700 p-4 transition-colors block"
                >
                  <div className="flex items-center gap-2 text-zinc-100 font-medium">
                    <Hash className="size-4 text-zinc-500" />
                    {r.name}
                  </div>
                  {r.description && (
                    <div className="text-xs text-zinc-500 mt-1 line-clamp-2">{r.description}</div>
                  )}
                  <div className="text-[11px] text-zinc-600 mt-3">
                    Created {formatRelativeTime(r.created_at)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="grid md:grid-cols-2 gap-6">
          <section>
            <h2 className="text-sm font-medium text-zinc-300 mb-3">My tasks</h2>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 divide-y divide-zinc-900">
              {myTasks && myTasks.length === 0 ? (
                <div className="p-6 text-sm text-zinc-500 text-center">
                  Nothing on your plate — inbox zero.
                </div>
              ) : (
                (myTasks ?? []).map((t) => (
                  <Link
                    key={t.id}
                    to="/w/$slug/tasks"
                    params={{ slug }}
                    className="flex items-center gap-3 p-3 hover:bg-zinc-900/40"
                  >
                    <div className="size-2 rounded-full bg-zinc-500" />
                    <div className="text-sm text-zinc-200 flex-1 truncate">{t.title}</div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                      {t.status}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </section>
          <section>
            <h2 className="text-sm font-medium text-zinc-300 mb-3 flex items-center gap-2">
              <Activity className="size-4" /> Recent activity
            </h2>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 space-y-3">
              {recent && recent.length === 0 && (
                <div className="text-sm text-zinc-500">Quiet so far.</div>
              )}
              {(recent ?? []).map((e) => {
                const name = e.profiles?.full_name || e.profiles?.email || "Someone";
                return (
                  <div key={e.id} className="flex items-start gap-2.5 text-sm">
                    <div className="size-6 rounded-full bg-zinc-800 grid place-items-center text-[10px] text-zinc-200 shrink-0">
                      {initialsFromName(name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-zinc-300">
                        <span className="text-zinc-100 font-medium">{name}</span>{" "}
                        <span className="text-zinc-500">
                          {ACTIVITY_LABEL[e.event_type] ??
                            e.event_type.replaceAll(".", " ").replaceAll("_", " ")}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-600">
                        {formatRelativeTime(e.created_at)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Plus;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
      <div className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wider">
        <Icon className="size-3.5" /> {label}
      </div>
      <div className="text-3xl font-semibold text-zinc-100 mt-2 tabular-nums">{value}</div>
    </div>
  );
}
