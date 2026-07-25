import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/jite-utils";

export function ConvertToTaskDialog({
  open,
  onOpenChange,
  workspaceId,
  roomId,
  sourceMessageId,
  initialContent,
  members,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  workspaceId: string;
  roomId?: string;
  sourceMessageId?: string;
  initialContent?: string;
  members: Array<{
    user_id: string;
    profiles: { full_name: string | null; email: string | null } | null;
  }>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<(typeof TASK_PRIORITIES)[number]>("medium");
  const [status, setStatus] = useState<(typeof TASK_STATUSES)[number]>("todo");
  const [assignee, setAssignee] = useState<string>("unassigned");
  const [dueDate, setDueDate] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    if (open && initialContent) {
      const first = initialContent.split("\n")[0].slice(0, 120);
      setTitle(first);
      setDescription(initialContent.length > first.length ? initialContent : "");
    }
  }, [open, initialContent]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase.from("tasks").insert({
        workspace_id: workspaceId,
        room_id: roomId ?? null,
        source_message_id: sourceMessageId ?? null,
        title: title.trim(),
        description: description.trim() || null,
        status,
        priority,
        assignee_id: assignee === "unassigned" ? null : assignee,
        created_by: userId,
        due_date: dueDate ? new Date(dueDate).toISOString() : null,
      });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["tasks", workspaceId] });
      qc.invalidateQueries({ queryKey: ["room-tasks", roomId] });
      qc.invalidateQueries({ queryKey: ["activity", workspaceId] });
      qc.invalidateQueries({ queryKey: ["activity", workspaceId, roomId] });
      qc.invalidateQueries({ queryKey: ["dashboard-activity", workspaceId] });
      toast.success("Task created");
      onOpenChange(false);
      setTitle("");
      setDescription("");
      setPriority("medium");
      setStatus("todo");
      setAssignee("unassigned");
      setDueDate("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-zinc-400" /> Convert to task
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="t-title">Title</Label>
            <Input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-zinc-900 border-zinc-800"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-desc">Description</Label>
            <Textarea
              id="t-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="bg-zinc-900 border-zinc-800"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as (typeof TASK_STATUSES)[number])}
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
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => setPriority(v as (typeof TASK_PRIORITIES)[number])}
              >
                <SelectTrigger className="bg-zinc-900 border-zinc-800">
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
            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select value={assignee} onValueChange={setAssignee}>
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
          <DialogFooter>
            <div className="space-y-1.5 w-full mb-2">
              <Label htmlFor="t-due">Due date (optional)</Label>
              <Input
                id="t-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-zinc-900 border-zinc-800"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="bg-zinc-100 text-black hover:bg-white"
            >
              {loading && <Loader2 className="size-4 animate-spin mr-2" />}
              Create task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
