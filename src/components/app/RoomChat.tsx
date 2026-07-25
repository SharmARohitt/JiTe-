import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { formatRelativeTime, initialsFromName } from "@/lib/jite-utils";
import { ConvertToTaskDialog } from "./ConvertToTaskDialog";
import { Pin, Sparkles, Send } from "lucide-react";
import { EmptyState } from "./EmptyState";
import { MessageSquare } from "lucide-react";

type Member = {
  user_id: string;
  profiles: { full_name: string | null; email: string | null } | null;
};

export function RoomChat({
  workspaceId,
  roomId,
  members,
}: {
  workspaceId: string;
  roomId: string;
  members: Member[];
}) {
  const qc = useQueryClient();
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);
  const [convertSource, setConvertSource] = useState<{ id: string; content: string } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const { data: messages } = useQuery({
    queryKey: ["messages", roomId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*, profiles(id, full_name, email, avatar_url)")
        .eq("room_id", roomId)
        .order("created_at", { ascending: true })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel(`room-${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages", filter: `room_id=eq.${roomId}` },
        () => {
          qc.invalidateQueries({ queryKey: ["messages", roomId] });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, qc]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("messages").insert({
        room_id: roomId,
        workspace_id: workspaceId,
        user_id: userData.user!.id,
        content: content.trim(),
      });
      if (error) throw error;
      setContent("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  }

  async function togglePin(messageId: string, pinned: boolean) {
    const { error } = await supabase
      .from("messages")
      .update({ is_pinned: !pinned })
      .eq("id", messageId);
    if (error) toast.error(error.message);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages?.length === 0 && (
          <EmptyState
            icon={MessageSquare}
            title="Start the conversation"
            description="Messages posted here can be pinned or converted into tasks in one click."
          />
        )}
        {(messages ?? []).map((m) => {
          const name = m.profiles?.full_name || m.profiles?.email || "Member";
          return (
            <div
              key={m.id}
              className="group flex gap-3 rounded-lg px-2 py-1.5 hover:bg-zinc-900/40 transition-colors"
            >
              <div className="size-8 rounded-full bg-zinc-800 grid place-items-center text-xs font-medium text-zinc-200 shrink-0">
                {initialsFromName(name)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-zinc-100">{name}</span>
                  <span className="text-[11px] text-zinc-600">
                    {formatRelativeTime(m.created_at)}
                  </span>
                  {m.is_pinned && (
                    <span className="text-[10px] uppercase tracking-wider text-amber-400/80 flex items-center gap-1">
                      <Pin className="size-3" /> pinned
                    </span>
                  )}
                </div>
                <div className="text-sm text-zinc-300 whitespace-pre-wrap break-words">
                  {m.content}
                </div>
              </div>
              <div className="opacity-0 group-hover:opacity-100 flex items-start gap-1 shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-zinc-400"
                  onClick={() => togglePin(m.id, !!m.is_pinned)}
                >
                  <Pin className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-zinc-400"
                  onClick={() => {
                    setConvertSource({ id: m.id, content: m.content });
                    setConvertOpen(true);
                  }}
                >
                  <Sparkles className="size-3.5 mr-1" /> Task
                </Button>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="border-t border-zinc-800 p-4 bg-zinc-950/60">
        <div className="flex gap-2 items-end">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Message the room… (Enter to send, Shift+Enter for newline)"
            className="bg-zinc-900/60 border-zinc-800 min-h-[44px] max-h-40 resize-none"
            rows={1}
          />
          <Button
            type="submit"
            disabled={sending || !content.trim()}
            className="bg-zinc-100 text-black hover:bg-white h-11"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </form>
      <ConvertToTaskDialog
        open={convertOpen}
        onOpenChange={setConvertOpen}
        workspaceId={workspaceId}
        roomId={roomId}
        sourceMessageId={convertSource?.id}
        initialContent={convertSource?.content}
        members={members}
      />
    </div>
  );
}
