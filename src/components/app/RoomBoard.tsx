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
import { Plus, KanbanSquare, Calendar } from "lucide-react";
import { ConvertToTaskDialog } from "./ConvertToTaskDialog";
import { TaskDrawer } from "./TaskDrawer";
import { EmptyState } from "./EmptyState";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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

const COLUMN_ACCENT: Record<TaskStatus, string> = {
  todo: "oklch(0.55 0 0)",
  doing: "oklch(0.65 0.15 230)",
  review: "oklch(0.70 0.15 75)",
  done: "oklch(0.60 0.14 145)",
};

const COLUMN_GLOW: Record<TaskStatus, string> = {
  todo: "oklch(0.22 0.005 265)",
  doing: "oklch(0.18 0.04 230)",
  review: "oklch(0.18 0.04 75)",
  done: "oklch(0.16 0.04 145)",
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

  // Realtime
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
      .on("postgres_changes", filter, () => qc.invalidateQueries({ queryKey }))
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
    qc.setQueryData<Task[]>(queryKey, (old) =>
      (old ?? []).map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    );
    const { error } = await supabase.from("tasks").update({ status: newStatus }).eq("id", taskId);
    if (error) {
      toast.error(error.message);
      qc.setQueryData(queryKey, previousTasks);
    } else {
      qc.invalidateQueries({ queryKey: ["activity", workspaceId] });
      qc.invalidateQueries({ queryKey: ["activity", workspaceId, task.room_id ?? undefined] });
      qc.invalidateQueries({ queryKey: ["dashboard-activity", workspaceId] });
    }
  }

  const activeTask = dragId ? tasks?.find((t) => t.id === dragId) : null;

  if (!tasks)
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-zinc-600">
          <span className="size-4 rounded-full border-2 border-zinc-700 border-t-zinc-400 animate-spin" />
          Loading board…
        </div>
      </div>
    );

  return (
    <div className="h-full flex flex-col p-4 gap-4">
      {/* Board header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-zinc-200">Kanban Board</h2>
          <p className="text-[11px] text-zinc-600 mt-0.5">Drag cards to update status</p>
        </div>
        <Button
          size="sm"
          onClick={() => setCreateOpen(true)}
          className="h-8 gap-1.5 bg-zinc-200 hover:bg-white text-black text-xs font-medium"
        >
          <Plus className="size-3.5" /> New task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={KanbanSquare}
          title="Board is empty"
          description="Create a task or convert a chat message into one."
          action={
            <Button
              size="sm"
              onClick={() => setCreateOpen(true)}
              className="bg-zinc-200 hover:bg-white text-black"
            >
              <Plus className="size-3.5 mr-1" /> New task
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 flex-1 min-h-0">
            {TASK_STATUSES.map((status) => (
              <BoardColumn
                key={status}
                status={status}
                count={columns[status].length}
                accent={COLUMN_ACCENT[status]}
                glow={COLUMN_GLOW[status]}
              >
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
  accent,
  glow,
}: {
  status: TaskStatus;
  count: number;
  children: React.ReactNode;
  accent: string;
  glow: string;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "rounded-xl flex flex-col min-h-0 border transition-colors duration-150",
        isOver ? "border-white/20" : "border-white/[0.06]",
      )}
      style={{ background: isOver ? glow : "oklch(0.10 0.004 265)" }}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-3 py-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <span
            className="size-2 rounded-full"
            style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
          />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {TASK_STATUS_LABEL[status]}
          </span>
        </div>
        <span
          className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded-full"
          style={{ background: "oklch(0.16 0.005 265)", color: "oklch(0.50 0 0)" }}
        >
          {count}
        </span>
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-[120px]">
        {children}
        {count === 0 && (
          <div
            className="h-16 rounded-lg border border-dashed flex items-center justify-center text-[11px] text-zinc-700"
            style={{ borderColor: "oklch(0.22 0.005 265)" }}
          >
            Drop here
          </div>
        )}
      </div>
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
      className={cn("cursor-pointer select-none", isDragging && "opacity-30")}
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
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== "done";

  return (
    <div
      className={cn(
        "rounded-lg border p-3 transition-colors group/card",
        dragging
          ? "shadow-2xl ring-1 ring-white/20 border-white/20"
          : "border-white/[0.07] hover:border-white/[0.14]",
      )}
      style={{
        background: dragging ? "oklch(0.16 0.005 265)" : "oklch(0.13 0.005 265)",
      }}
    >
      {/* Priority dot */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <span
          className={cn(
            "text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border",
            PRIORITY_COLOR[task.priority as keyof typeof PRIORITY_COLOR],
          )}
        >
          {task.priority}
        </span>
        {assignee && (
          <span className="size-5 rounded-full bg-zinc-800 ring-1 ring-white/10 grid place-items-center text-[9px] font-semibold text-zinc-400 shrink-0">
            {initialsFromName(assignee)}
          </span>
        )}
      </div>

      <p className="text-sm text-zinc-200 leading-snug font-medium group-hover/card:text-zinc-100 transition-colors">
        {task.title}
      </p>

      {task.due_date && (
        <div
          className={cn(
            "flex items-center gap-1 mt-2 text-[10px]",
            isOverdue ? "text-rose-400" : "text-zinc-600",
          )}
        >
          <Calendar className="size-3" />
          {new Date(task.due_date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
          {isOverdue && " · overdue"}
        </div>
      )}
    </div>
  );
}
