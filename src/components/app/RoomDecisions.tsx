import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Pin, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { formatRelativeTime } from "@/lib/jite-utils";
import { EmptyState } from "./EmptyState";

export function RoomDecisions({ workspaceId, roomId }: { workspaceId: string; roomId?: string }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [url, setUrl] = useState("");

  const { data } = useQuery({
    queryKey: ["decisions", workspaceId, roomId],
    queryFn: async () => {
      let q = supabase
        .from("decisions")
        .select("*, profiles(full_name, email)")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });
      if (roomId) q = q.eq("room_id", roomId);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });

  // Realtime: decisions pinned by others appear immediately
  useEffect(() => {
    const channelId = roomId ? `decisions-room-${roomId}` : `decisions-ws-${workspaceId}`;
    const filter = roomId
      ? {
          event: "*" as const,
          schema: "public" as const,
          table: "decisions",
          filter: `room_id=eq.${roomId}`,
        }
      : { event: "*" as const, schema: "public" as const, table: "decisions" };
    const ch = supabase
      .channel(channelId)
      .on("postgres_changes", filter, () => {
        qc.invalidateQueries({ queryKey: ["decisions", workspaceId, roomId] });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [workspaceId, roomId, qc]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    if (!userId) return toast.error("Not signed in");
    const { error } = await supabase.from("decisions").insert({
      workspace_id: workspaceId,
      room_id: roomId ?? null,
      title: title.trim(),
      content: summary.trim() || null,
      link_url: url.trim() || null,
      created_by: userId,
    });
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["decisions", workspaceId, roomId] });
    setTitle("");
    setSummary("");
    setUrl("");
    setOpen(false);
    toast.success("Decision pinned");
  }

  async function remove(id: string) {
    if (!confirm("Remove this decision?")) return;
    await supabase.from("decisions").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["decisions", workspaceId, roomId] });
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">Decisions & links</h2>
          <p className="text-xs text-zinc-500">
            Pin the outcomes and references your team keeps coming back to.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-zinc-100 text-black hover:bg-white">
              <Plus className="size-4 mr-1" /> Pin decision
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
            <DialogHeader>
              <DialogTitle>Pin a decision</DialogTitle>
            </DialogHeader>
            <form onSubmit={create} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-zinc-900 border-zinc-800"
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label>Summary</Label>
                <Textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  className="bg-zinc-900 border-zinc-800"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Link (optional)</Label>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://…"
                  className="bg-zinc-900 border-zinc-800"
                />
              </div>
              <DialogFooter>
                <Button type="submit" className="bg-zinc-100 text-black hover:bg-white">
                  Pin decision
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!data ? (
        <div className="p-8 text-center text-zinc-500">Loading…</div>
      ) : data.length === 0 ? (
        <EmptyState
          icon={Pin}
          title="No decisions pinned yet"
          description="Capture the calls your team makes so they don't get lost in scroll."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {data.map((d) => (
            <div
              key={d.id}
              className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4 group relative"
            >
              <div className="flex items-center gap-2 text-amber-300/80 text-[10px] uppercase tracking-wider mb-2">
                <Pin className="size-3" /> Decision
              </div>
              <div className="text-sm font-medium text-zinc-100">{d.title}</div>
              {d.content && (
                <div className="text-xs text-zinc-400 mt-1 whitespace-pre-wrap">{d.content}</div>
              )}
              {d.link_url && (
                <a
                  href={d.link_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-sky-400 hover:underline mt-2 inline-flex items-center gap-1"
                >
                  <ExternalLink className="size-3" /> Open link
                </a>
              )}
              <div className="mt-3 text-[11px] text-zinc-600">
                {d.profiles?.full_name || d.profiles?.email} · {formatRelativeTime(d.created_at)}
              </div>
              <button
                onClick={() => remove(d.id)}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
