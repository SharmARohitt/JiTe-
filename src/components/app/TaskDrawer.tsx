import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Loader2,
  Trash2,
  Plus,
  MessageSquare,
  CheckSquare,
  Calendar,
  User,
  Tag,
  AlertCircle,
} from "lucide-react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  TASK_STATUS_LABEL,
  formatRelativeTime,
  PRIORITY_COLOR,
  initialsFromName,
} from "@/lib/jite-utils";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { cn } from "@/lib/utils";

type Member = {
  user_id: string;
  profiles: { full_name: string | null; email: string | null } | null;
};

const STATUS_COLORS: Record<string, string> = {
  todo: "text-zinc-400 border-zinc-700 bg-zinc-900/60",
  doing: "text-sky-300 border-sky-800/60 bg-sky-950/40",
  review: "text-amber-300 border-amber-800/60 bg-amber-950/40",
  done: "text-emerald-300 border-emerald-800/60 bg-emerald-950/40",
};

export function TaskDrawer({
  taskId,
  onClose,
  workspaceId,
  members,
}: {
  taskId: string | null;
  onClose: () => void;
  workspaceId: string;
  members: Member[];
}) {
  const qc = useQueryClient();
  const open = !!taskId;

  const { data: task, isLoading: taskLoading } = useQuery({
    queryKey: ["task", taskId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", taskId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!taskId,
  });

  const { data: checklist } = useQuery({
    queryKey: ["task-checklist", taskId],
    queryFn: async () => {
      const { data } = await supabase
        .from("task_checklist_items")
        .select("*")
        .eq("task_id", taskId!)
        .order("position");
      return data ?? [];
    },
    enabled: !!taskId,
  });

  const { data: comments } = useQuery({
    queryKey: ["task-comments", taskId],
    queryFn: async () => {
      const { data } = await supabase
        .from("task_comments")
        .select("*, profiles(full_name, email, avatar_url)")
        .eq("task_id", taskId!)
        .order("created_at", { ascending: true });
      return data ?? [];
    },
    enabled: !!taskId,
  });

  const { data: srcMessage } = useQuery({
    queryKey: ["src-message", task?.source_message_id],
    queryFn: async () => {
      const { data } = await supabase
        .from("messages")
        .select("content, profiles(full_name, email)")
        .eq("id", task!.source_message_id!)
        .maybeSingle();
      return data;
    },
    enabled: !!task?.source_message_id,
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
    }
  }, [task]);

  // Realtime subscriptions
  useEffect(() => {
    if (!taskId) return;
    const ch = supabase
      .channel(`task-detail-${taskId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "task_comments", filter: `task_id=eq.${taskId}` },
        () => qc.invalidateQueries({ queryKey: ["task-comments", taskId] }),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "task_checklist_items",
          filter: `task_id=eq.${taskId}`,
        },
        () => qc.invalidateQueries({ queryKey: ["task-checklist", taskId] }),
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "tasks", filter: `id=eq.${taskId}` },
        () => qc.invalidateQueries({ queryKey: ["task", taskId] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [taskId, qc]);

  async function update(patch: TablesUpdate<"tasks">) {
    if (!taskId) return;
    const { error } = await supabase.from("tasks").update(patch).eq("id", taskId);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["task", taskId] });
    qc.invalidateQueries({ queryKey: ["tasks", workspaceId] });
    qc.invalidateQueries({ queryKey: ["room-tasks", task?.room_id] });
    qc.invalidateQueries({ queryKey: ["activity", workspaceId] });
    qc.invalidateQueries({ queryKey: ["activity", workspaceId, task?.room_id] });
    qc.invalidateQueries({ queryKey: ["dashboard-activity", workspaceId] });
    qc.invalidateQueries({ queryKey: ["dashboard-my-tasks", workspaceId] });
  }

  async function addComment() {
    if (!newComment.trim() || !taskId) return;
    setSubmittingComment(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase.from("task_comments").insert({
        task_id: taskId,
        user_id: userId,
        content: newComment.trim(),
      });
      if (error) throw error;
      setNewComment("");
      qc.invalidateQueries({ queryKey: ["task-comments", taskId] });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to post comment");
    } finally {
      setSubmittingComment(false);
    }
  }

  async function addChecklist() {
    if (!newItem.trim() || !taskId) return;
    const { error } = await supabase.from("task_checklist_items").insert({
      task_id: taskId,
      title: newItem.trim(),
      position: checklist?.length ?? 0,
    });
    if (error) return toast.error(error.message);
    setNewItem("");
    qc.invalidateQueries({ queryKey: ["task-checklist", taskId] });
  }

  async function toggleItem(id: string, completed: boolean) {
    await supabase.from("task_checklist_items").update({ completed }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["task-checklist", taskId] });
  }

  async function removeItem(id: string) {
    await supabase.from("task_checklist_items").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["task-checklist", taskId] });
  }

  async function deleteTask() {
    if (!taskId || !confirm("Delete this task? This cannot be undone.")) return;
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["tasks", workspaceId] });
    qc.invalidateQueries({ queryKey: ["room-tasks", task?.room_id] });
    qc.invalidateQueries({ queryKey: ["activity", workspaceId] });
    qc.invalidateQueries({ queryKey: ["dashboard-my-tasks", workspaceId] });
    onClose();
  }

  const completedCount = (checklist ?? []).filter((i) => i.completed).length;
  const totalCount = (checklist ?? []).length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isOverdue =
    task?.due_date && new Date(task.due_date) < new Date() && task.status !== "done";
  const assignee = task?.assignee_id
    ? members.find((m) => m.user_id === task.assignee_id)
    : null;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto border-l p-0"
        style={{
          background: "oklch(0.09 0.004 265)",
          borderColor: "oklch(0.20 0.005 265)",
        }}
      >
        {taskLoading || !task ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="size-5 animate-spin text-zinc-600" />
          </div>
        ) : (
          <>
            {/* Header band */}
            <div
              className="px-5 pt-5 pb-4 border-b"
              style={{ borderColor: "oklch(0.18 0.005 265)" }}
            >
              <SheetHeader className="mb-3">
                <SheetTitle className="sr-only">Task detail</SheetTitle>
              </SheetHeader>

              {/* Status + Priority row */}
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border",
                    STATUS_COLORS[task.status] ?? "text-zinc-400 border-zinc-700",
                  )}
                >
                  {TASK_STATUS_LABEL[task.status] ?? task.status}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border",
                    PRIORITY_COLOR[task.priority as keyof typeof PRIORITY_COLOR],
                  )}
                >
                  {task.priority}
                </span>
                {isOverdue && (
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border border-rose-800/60 bg-rose-950/40 text-rose-300 flex items-center gap-1">
                    <AlertCircle className="size-2.5" /> Overdue
                  </span>
                )}
              </div>

              {/* Title */}
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => title !== task.title && update({ title })}
                className="border-0 bg-transparent px-0 text-lg font-semibold text-zinc-100 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-zinc-600"
                placeholder="Task title…"
              />
            </div>

            <div className="px-5 py-4 space-y-5">
              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-zinc-600 mb-1.5">
                    <Tag className="size-3" /> Status
                  </div>
                  <Select
                    value={task.status}
                    onValueChange={(v) =>
                      update({ status: v as (typeof TASK_STATUSES)[number] })
                    }
                  >
                    <SelectTrigger
                      className="h-8 text-xs border"
                      style={{
                        background: "oklch(0.13 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      style={{
                        background: "oklch(0.12 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                      className="text-zinc-100"
                    >
                      {TASK_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {TASK_STATUS_LABEL[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-zinc-600 mb-1.5">
                    <AlertCircle className="size-3" /> Priority
                  </div>
                  <Select
                    value={task.priority}
                    onValueChange={(v) =>
                      update({ priority: v as (typeof TASK_PRIORITIES)[number] })
                    }
                  >
                    <SelectTrigger
                      className="h-8 text-xs border"
                      style={{
                        background: "oklch(0.13 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      style={{
                        background: "oklch(0.12 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                      className="text-zinc-100"
                    >
                      {TASK_PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-zinc-600 mb-1.5">
                    <User className="size-3" /> Assignee
                  </div>
                  <Select
                    value={task.assignee_id ?? "unassigned"}
                    onValueChange={(v) =>
                      update({ assignee_id: v === "unassigned" ? null : v })
                    }
                  >
                    <SelectTrigger
                      className="h-8 text-xs border"
                      style={{
                        background: "oklch(0.13 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                    >
                      <SelectValue>
                        {assignee ? (
                          <span className="flex items-center gap-1.5">
                            <span className="size-4 rounded-full bg-zinc-700 grid place-items-center text-[8px] font-bold">
                              {initialsFromName(
                                assignee.profiles?.full_name,
                                assignee.profiles?.email,
                              )}
                            </span>
                            {assignee.profiles?.full_name || assignee.profiles?.email}
                          </span>
                        ) : (
                          "Unassigned"
                        )}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent
                      style={{
                        background: "oklch(0.12 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                      className="text-zinc-100"
                    >
                      <SelectItem value="unassigned">Unassigned</SelectItem>
                      {members.map((m) => (
                        <SelectItem key={m.user_id} value={m.user_id}>
                          {m.profiles?.full_name || m.profiles?.email || "Member"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-zinc-600 mb-1.5">
                    <Calendar className="size-3" /> Due date
                  </div>
                  <Input
                    type="date"
                    value={
                      task.due_date ? new Date(task.due_date).toISOString().slice(0, 10) : ""
                    }
                    onChange={(e) =>
                      update({
                        due_date: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="h-8 text-xs border"
                    style={{
                      background: "oklch(0.13 0.005 265)",
                      borderColor: "oklch(0.22 0.005 265)",
                    }}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-1.5">
                  Description
                </div>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() =>
                    description !== (task.description ?? "") &&
                    update({ description: description || null })
                  }
                  rows={3}
                  className="text-sm border resize-none"
                  style={{
                    background: "oklch(0.12 0.005 265)",
                    borderColor: "oklch(0.22 0.005 265)",
                  }}
                  placeholder="Add context, requirements, or notes…"
                />
              </div>

              {/* Checklist with progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-zinc-600">
                    <CheckSquare className="size-3" /> Checklist
                  </div>
                  {totalCount > 0 && (
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {completedCount}/{totalCount}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                {totalCount > 0 && (
                  <div className="mb-3">
                    <div
                      className="h-1 rounded-full overflow-hidden"
                      style={{ background: "oklch(0.20 0.005 265)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${progressPct}%`,
                          background:
                            progressPct === 100
                              ? "oklch(0.60 0.14 145)"
                              : "oklch(0.65 0.15 230)",
                        }}
                      />
                    </div>
                    {progressPct === 100 && (
                      <p className="text-[10px] text-emerald-400 mt-1">All done ✓</p>
                    )}
                  </div>
                )}

                <div className="space-y-1">
                  {(checklist ?? []).map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 group transition-colors"
                      style={{ background: it.completed ? "oklch(0.12 0.005 265)" : undefined }}
                    >
                      <Checkbox
                        checked={it.completed}
                        onCheckedChange={(c) => toggleItem(it.id, !!c)}
                        className="shrink-0"
                      />
                      <span
                        className={cn(
                          "text-sm flex-1 transition-colors",
                          it.completed ? "line-through text-zinc-600" : "text-zinc-300",
                        )}
                      >
                        {it.title}
                      </span>
                      <button
                        onClick={() => removeItem(it.id)}
                        className="opacity-0 group-hover:opacity-100 text-zinc-700 hover:text-rose-400 transition-all"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addChecklist();
                    }}
                    className="flex gap-2 mt-1"
                  >
                    <Input
                      value={newItem}
                      onChange={(e) => setNewItem(e.target.value)}
                      placeholder="Add item…"
                      className="h-8 text-sm border"
                      style={{
                        background: "oklch(0.12 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                    />
                    <Button
                      type="submit"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 shrink-0 text-zinc-500 hover:text-zinc-200"
                    >
                      <Plus className="size-4" />
                    </Button>
                  </form>
                </div>
              </div>

              {/* Source message */}
              {srcMessage && (
                <div
                  className="rounded-lg border p-3"
                  style={{
                    background: "oklch(0.12 0.005 265)",
                    borderColor: "oklch(0.22 0.005 265)",
                  }}
                >
                  <div className="text-[10px] uppercase tracking-widest text-zinc-600 flex items-center gap-1.5 mb-1.5">
                    <MessageSquare className="size-3" /> Source message
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed">"{srcMessage.content}"</p>
                  <p className="text-[11px] text-zinc-600 mt-1">
                    — {srcMessage.profiles?.full_name || srcMessage.profiles?.email}
                  </p>
                </div>
              )}

              {/* Comments */}
              <div>
                <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-3">
                  Comments ({comments?.length ?? 0})
                </div>
                <div className="space-y-4">
                  {(comments ?? []).map((c) => (
                    <div key={c.id} className="flex gap-3">
                      <div className="size-7 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 ring-1 ring-white/10 grid place-items-center text-[10px] font-bold text-zinc-300 shrink-0">
                        {initialsFromName(c.profiles?.full_name, c.profiles?.email)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xs font-medium text-zinc-300">
                            {c.profiles?.full_name || c.profiles?.email}
                          </span>
                          <span className="text-[10px] text-zinc-600">
                            {formatRelativeTime(c.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-400 mt-0.5 leading-relaxed">
                          {c.content}
                        </p>
                      </div>
                    </div>
                  ))}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addComment();
                    }}
                    className="flex gap-2 items-end"
                  >
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          addComment();
                        }
                      }}
                      placeholder="Write a comment… (Enter to post)"
                      rows={2}
                      className="flex-1 text-sm border resize-none"
                      style={{
                        background: "oklch(0.12 0.005 265)",
                        borderColor: "oklch(0.22 0.005 265)",
                      }}
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={submittingComment || !newComment.trim()}
                      className="h-9 bg-zinc-200 hover:bg-white text-black shrink-0"
                    >
                      {submittingComment ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        "Post"
                      )}
                    </Button>
                  </form>
                </div>
              </div>

              {/* Danger zone */}
              <div
                className="pt-4 border-t flex justify-end"
                style={{ borderColor: "oklch(0.18 0.005 265)" }}
              >
                <Button
                  variant="ghost"
                  onClick={deleteTask}
                  className="text-rose-500 hover:text-rose-300 hover:bg-rose-950/30 text-xs h-8"
                >
                  <Trash2 className="size-3.5 mr-1.5" /> Delete task
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
