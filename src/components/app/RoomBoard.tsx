import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  useDroppable,
  useDraggable,
} from "@dnd-kit/core";
import {
  TASK_STATUSES,
  TASK_STATUS_LABEL,
  type TaskStatus,
  PRIORITY_COLOR,
  initialsFromName,
} from "@/lib/jite-utils";
import { Button } from "@/components/ui/button";
import { Plus, KanbanSquare } from "lucide-react";
import { ConvertToTaskDialog } from "./ConvertToTaskDialog";
import { TaskDrawer } from "./TaskDrawer";
import { EmptyState } from "./EmptyState";
import { toast } from "sonner";

type Member = {
  user_id: string;
  profiles: { full_name: string | null; email: string | null } | null;
};
type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: string;
  assignee_id: string | null;
  due_date: string | null;
  room_id: string | null;
};

export function RoomBoard({
  workspaceId,
  roomId,
  members,
}: {
  workspaceId: string;
  roomId?: string;
  members: Member[];
}) {
  const qc = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const queryKey = roomId ? ["room-tasks", roomId] : ["tasks", workspaceId];
  const { data: tasks } = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase
        .from("tasks")
        .select("id, title, status, priority, assignee_id, due_date, room_id")
        .eq("workspace_id", workspaceId);
      if (roomId) q = q.eq("room_id", roomId);
      const { data, error } = await q.order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Task[];
    },
  });

  // Realtime: keep board in sync across users
  useEffect(() => {
    const channelId = roomId ? `board-room-${roomId}` : `board-ws-${workspaceId}`;
    const filter = roomId
      ? {
          event: "*" as const,
          schema: "public" as const,
          table: "tasks",
          filter: `room_id=eq.${roomId}`,
        }
      : { event: "*" as const, schema: "public" as const, table: "tasks" };
    const ch = supabase
      .channel(channelId)
      .on("postgres_changes", filter, () => {
        qc.invalidateQueries({ queryKey });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [roomId, workspaceId, qc]); // eslint-disable-line react-hooks/exhaustive-deps

  const columns = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = { todo: [], doing: [], review: [], done: [] };
    (tasks ?? []).forEach((t) => {
      map[t.status].push(t);
    });
    return map;
  }, [tasks]);

  const assigneeName = (id: string | null) => {
    if (!id) return null;
    const m = members.find((x) => x.user_id === id);
    return m?.profiles?.full_name || m?.profiles?.email || "Member";
  };

  async function onDragEnd(e: DragEndEvent) {
    setDragId(null);
    const overId = e.over?.id?.toString();
    if (!overId || !TASK_STATUSES.includes(overId as TaskStatus)) return;
    const taskId = e.active.id.toString();
    const task = tasks?.find((t) => t.id === taskId);
    if (!task || task.status === overId) return;
    const newStatus = overId as TaskStatus;
    const previousTasks = qc.getQueryData<Task[]>(queryKey);

    // Optimistic update
    qc.setQueryData<Task[]>(queryKey, (old) =>
      (old ?? []).map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    );

    const { error } = await supabase.from("tasks").update({ status: newStatus }).eq("id", taskId);

    if (error) {
      toast.error(error.message);
      // Roll back on failure
      qc.setQueryData(queryKey, previousTasks);
    } else {
      // Invalidate activity so the timeline updates
      qc.invalidateQueries({ queryKey: ["activity", workspaceId] });
      qc.invalidateQueries({ queryKey: ["activity", workspaceId, task.room_id ?? undefined] });
      qc.invalidateQueries({ queryKey: ["dashboard-activity", workspaceId] });
    }
  }

  const activeTask = dragId ? tasks?.find((t) => t.id === dragId) : null;

  if (!tasks) return <div className="p-8 text-center text-zinc-500">Loading…</div>;

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Board</h2>
          <p className="text-xs text-zinc-500">Drag cards between columns to move work forward.</p>
        </div>
        <Button
          size="sm"
          className="bg-zinc-100 text-black hover:bg-white"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="size-4 mr-1" /> New task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={KanbanSquare}
          title="Your board is empty"
          description="Create a task, or convert a chat message into a task from the Chat tab."
          action={
            <Button
              size="sm"
              onClick={() => setCreateOpen(true)}
              className="bg-zinc-100 text-black hover:bg-white"
            >
              <Plus className="size-4 mr-1" /> New task
            </Button>
          }
        />
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={(e) => setDragId(e.active.id.toString())}
          onDragEnd={onDragEnd}
          onDragCancel={() => setDragId(null)}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 flex-1 min-h-0">
            {TASK_STATUSES.map((status) => (
              <BoardColumn key={status} status={status} count={columns[status].length}>
                {columns[status].map((t) => (
                  <BoardCard
                    key={t.id}
                    task={t}
                    onOpen={() => setActiveTaskId(t.id)}
                    assignee={assigneeName(t.assignee_id)}
                  />
                ))}
              </BoardColumn>
            ))}
          </div>
          <DragOverlay>
            {activeTask && (
              <BoardCardVisual
                task={activeTask}
                assignee={assigneeName(activeTask.assignee_id)}
                dragging
              />
            )}
          </DragOverlay>
        </DndContext>
      )}

      <ConvertToTaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        workspaceId={workspaceId}
        roomId={roomId}
        members={members}
      />
      <TaskDrawer
        taskId={activeTaskId}
        onClose={() => setActiveTaskId(null)}
        workspaceId={workspaceId}
        members={members}
      />
    </div>
  );
}

function BoardColumn({
  status,
  count,
  children,
}: {
  status: TaskStatus;
  count: number;
  children: React.ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl border ${isOver ? "border-zinc-500 bg-zinc-900/40" : "border-zinc-800 bg-zinc-950/50"} p-3 flex flex-col min-h-0 transition-colors`}
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="text-xs font-medium uppercase tracking-wider text-zinc-400">
          {TASK_STATUS_LABEL[status]}
        </div>
        <div className="text-[11px] text-zinc-500 tabular-nums">{count}</div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">{children}</div>
    </div>
  );
}

function BoardCard({
  task,
  onOpen,
  assignee,
}: {
  task: Task;
  onOpen: () => void;
  assignee: string | null;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onOpen}
      className={`${isDragging ? "opacity-30" : ""} cursor-pointer`}
    >
      <BoardCardVisual task={task} assignee={assignee} />
    </div>
  );
}

function BoardCardVisual({
  task,
  assignee,
  dragging,
}: {
  task: Task;
  assignee: string | null;
  dragging?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border bg-zinc-900/80 backdrop-blur border-zinc-800 p-3 hover:border-zinc-700 transition-colors ${dragging ? "shadow-xl ring-1 ring-zinc-600" : ""}`}
    >
      <div className="text-sm text-zinc-100 leading-snug">{task.title}</div>
      <div className="mt-2 flex items-center justify-between">
        <span
          className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded border ${PRIORITY_COLOR[task.priority as keyof typeof PRIORITY_COLOR]}`}
        >
          {task.priority}
        </span>
        {assignee && (
          <span className="size-5 rounded-full bg-zinc-800 grid place-items-center text-[10px] text-zinc-200">
            {initialsFromName(assignee)}
          </span>
        )}
      </div>
    </div>
  );
}
