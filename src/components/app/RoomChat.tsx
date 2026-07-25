import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { formatRelativeTime, initialsFromName } from "@/lib/jite-utils";
import { ConvertToTaskDialog } from "./ConvertToTaskDialog";
import { Pin, Sparkles, Send, MessageSquare } from "lucide-react";
import { EmptyState } from "./EmptyState";
import { cn } from "@/lib/utils";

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
        () => qc.invalidateQueries({ queryKey: ["messages", roomId] }),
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
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!userId) throw new Error("Not signed in");
      const { error } = await supabase.from("messages").insert({
        room_id: roomId,
        workspace_id: workspaceId,
        user_id: userId,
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
    else qc.invalidateQueries({ queryKey: ["messages", roomId] });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {messages?.length === 0 && (
          <EmptyState
            icon={MessageSquare}
            title="Start the conversation"
            description="Messages here can be pinned or converted into tasks with one click."
          />
        )}

        {(messages ?? []).map((m, i) => {
          const prev = (messages ?? [])[i - 1];
          const name = m.profiles?.full_name || m.profiles?.email || "Member";
          const prevName = prev?.profiles?.full_name || prev?.profiles?.email;
          const grouped =
            prev &&
            prevName === name &&
            new Date(m.created_at).getTime() - new Date(prev.created_at).getTime() < 5 * 60 * 1000;

          return (
            <div
              key={m.id}
              className={cn(
                "group flex gap-3 rounded-lg px-3 py-1.5 hover:bg-white/[0.03] transition-colors",
                grouped ? "mt-0.5" : "mt-3",
              )}
            >
              {/* Avatar — only show for first in group */}
              <div className="size-8 shrink-0 mt-0.5">
                {!grouped ? (
                  <div className="size-8 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-900 ring-1 ring-white/10 grid place-items-center text-[11px] font-semibold text-zinc-300">
                    {initialsFromName(name)}
                  </div>
                ) : null}
              </div>

              <div className="flex-1 min-w-0">
                {!grouped && (
                  <div className="flex items-baseline gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-zinc-200">{name}</span>
                    <span className="text-[10px] text-zinc-600">
                      {formatRelativeTime(m.created_at)}
                    </span>
                    {m.is_pinned && (
                      <span className="text-[10px] text-amber-500/70 flex items-center gap-0.5">
                        <Pin className="size-2.5" /> pinned
                      </span>
                    )}
                  </div>
                )}
                <p className="text-sm text-zinc-300 whitespace-pre-wrap break-words leading-relaxed">
                  {m.content}
                </p>
              </div>

              {/* Hover actions */}
              <div className="opacity-0 group-hover:opacity-100 flex items-start gap-1 shrink-0 pt-0.5 transition-opacity">
                <button
                  onClick={() => togglePin(m.id, !!m.is_pinned)}
                  title={m.is_pinned ? "Unpin" : "Pin"}
                  className={cn(
                    "size-7 flex items-center justify-center rounded-md text-xs transition-colors",
                    m.is_pinned
                      ? "text-amber-400 bg-amber-950/30 hover:bg-amber-950/50"
                      : "text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.06]",
                  )}
                >
                  <Pin className="size-3.5" />
                </button>
                <button
                  onClick={() => {
                    setConvertSource({ id: m.id, content: m.content });
                    setConvertOpen(true);
                  }}
                  title="Convert to task"
                  className="size-7 flex items-center justify-center rounded-md text-zinc-600 hover:text-violet-300 hover:bg-violet-950/30 transition-colors"
                >
                  <Sparkles className="size-3.5" />
                </button>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div
        className="shrink-0 px-4 pb-4 pt-2 border-t"
        style={{ borderColor: "oklch(0.18 0.005 265)" }}
      >
        <form onSubmit={send}>
          <div
            className="flex gap-2 items-end rounded-xl border p-2"
            style={{
              background: "oklch(0.12 0.005 265)",
              borderColor: "oklch(0.22 0.005 265)",
            }}
          >
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Message the room…  (Enter to send, Shift+Enter for newline)"
              className="flex-1 bg-transparent border-0 text-sm text-zinc-200 placeholder:text-zinc-600 resize-none min-h-[36px] max-h-40 focus-visible:ring-0 focus-visible:ring-offset-0 px-1 py-0.5"
              rows={1}
            />
            <Button
              type="submit"
              disabled={sending || !content.trim()}
              size="sm"
              className="h-8 w-8 p-0 shrink-0 bg-zinc-200 hover:bg-white text-black rounded-lg disabled:opacity-30"
            >
              <Send className="size-3.5" />
            </Button>
          </div>
          <p className="text-[10px] text-zinc-700 mt-1.5 px-1">
            Enter to send · Shift+Enter for new line · Hover a message to pin or convert to task
          </p>
        </form>
      </div>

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
