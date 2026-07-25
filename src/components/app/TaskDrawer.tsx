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
import { Loader2, Trash2, Plus, MessageSquare } from "lucide-react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  formatRelativeTime,
  PRIORITY_COLOR,
} from "@/lib/jite-utils";
import type { TablesUpdate } from "@/integrations/supabase/types";

type Member = {
  user_id: string;
  profiles: { full_name: string | null; email: string | null } | null;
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

  const { data: task } = useQuery({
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
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
    }
  }, [task]);

  // Realtime: invalidate comments and checklist when task drawer is open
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
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("task_comments").insert({
      task_id: taskId,
      user_id: userData.user!.id,
      content: newComment.trim(),
    });
    if (error) return toast.error(error.message);
    setNewComment("");
    qc.invalidateQueries({ queryKey: ["task-comments", taskId] });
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
    if (!taskId || !confirm("Delete this task?")) return;
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["tasks", workspaceId] });
    qc.invalidateQueries({ queryKey: ["room-tasks", task?.room_id] });
    qc.invalidateQueries({ queryKey: ["activity", workspaceId] });
    qc.invalidateQueries({ queryKey: ["dashboard-my-tasks", workspaceId] });
    onClose();
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="bg-zinc-950 border-zinc-800 text-zinc-100 w-full sm:max-w-xl overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle className="text-zinc-100">Task</SheetTitle>
        </SheetHeader>
        {!task ? (
          <div className="p-8 text-center text-zinc-500">
            <Loader2 className="size-5 animate-spin inline" />
          </div>
        ) : (
          <div className="space-y-6 py-2">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => title !== task.title && update({ title })}
              className="bg-transparent border-zinc-800 text-lg font-semibold"
            />

            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="text-xs text-zinc-500 mb-1">Status</div>
                <Select
                  value={task.status}
                  onValueChange={(v) => update({ status: v as (typeof TASK_STATUSES)[number] })}
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                    {TASK_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-1">Priority</div>
                <Select
                  value={task.priority}
                  onValueChange={(v) => update({ priority: v as (typeof TASK_PRIORITIES)[number] })}
                >
                  <SelectTrigger
                    className={`border ${PRIORITY_COLOR[task.priority as keyof typeof PRIORITY_COLOR]}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                    {TASK_PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-1">Assignee</div>
                <Select
                  value={task.assignee_id ?? "unassigned"}
                  onValueChange={(v) => update({ assignee_id: v === "unassigned" ? null : v })}
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {members.map((m) => (
                      <SelectItem key={m.user_id} value={m.user_id}>
                        {m.profiles?.full_name || m.profiles?.email || "Member"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <div className="text-xs text-zinc-500 mb-1">Due date</div>
              <Input
                type="date"
                value={task.due_date ? new Date(task.due_date).toISOString().slice(0, 10) : ""}
                onChange={(e) =>
                  update({
                    due_date: e.target.value ? new Date(e.target.value).toISOString() : null,
                  })
                }
                className="bg-zinc-900 border-zinc-800"
              />
            </div>

            <div>
              <div className="text-xs text-zinc-500 mb-1">Description</div>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() =>
                  description !== (task.description ?? "") &&
                  update({ description: description || null })
                }
                rows={4}
                className="bg-zinc-900 border-zinc-800"
                placeholder="Add more context…"
              />
            </div>

            <div>
              <div className="text-xs text-zinc-500 mb-2">Checklist</div>
              <div className="space-y-1.5">
                {(checklist ?? []).map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-zinc-900/60 group"
                  >
                    <Checkbox
                      checked={it.completed}
                      onCheckedChange={(c) => toggleItem(it.id, !!c)}
                    />
                    <span
                      className={`text-sm flex-1 ${it.completed ? "line-through text-zinc-600" : "text-zinc-200"}`}
                    >
                      {it.title}
                    </span>
                    <button
                      onClick={() => removeItem(it.id)}
                      className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400"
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
                  className="flex gap-2"
                >
                  <Input
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    placeholder="Add checklist item"
                    className="bg-zinc-900 border-zinc-800 h-8 text-sm"
                  />
                  <Button type="submit" variant="ghost" size="sm" className="h-8 px-2">
                    <Plus className="size-4" />
                  </Button>
                </form>
              </div>
            </div>

            {srcMessage && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
                <div className="text-xs text-zinc-500 flex items-center gap-1.5 mb-1">
                  <MessageSquare className="size-3" /> Source message
                </div>
                <div className="text-sm text-zinc-300">{srcMessage.content}</div>
                <div className="text-xs text-zinc-600 mt-1">
                  — {srcMessage.profiles?.full_name || srcMessage.profiles?.email}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs text-zinc-500 mb-2">Comments</div>
              <div className="space-y-3">
                {(comments ?? []).map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <div className="size-7 rounded-full bg-zinc-800 grid place-items-center text-xs text-zinc-300 shrink-0">
                      {(c.profiles?.full_name || c.profiles?.email || "?")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs text-zinc-500">
                        {c.profiles?.full_name || c.profiles?.email} ·{" "}
                        {formatRelativeTime(c.created_at)}
                      </div>
                      <div className="text-sm text-zinc-200 mt-0.5">{c.content}</div>
                    </div>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addComment();
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment…"
                    className="bg-zinc-900 border-zinc-800 h-9 text-sm"
                  />
                  <Button type="submit" size="sm">
                    Post
                  </Button>
                </form>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex justify-end">
              <Button
                variant="ghost"
                onClick={deleteTask}
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/30"
              >
                <Trash2 className="size-4 mr-1.5" /> Delete task
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
