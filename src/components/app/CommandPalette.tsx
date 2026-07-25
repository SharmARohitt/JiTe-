import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import { Hash, ListChecks, MessageSquare, Pin } from "lucide-react";

type Row = {
  kind: "room" | "task" | "message" | "decision";
  id: string;
  title: string;
  sub?: string;
  roomId?: string | null;
};

export function CommandPalette({ workspaceId, slug }: { workspaceId: string; slug: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const needle = q.trim();
      if (needle.length < 2) {
        const { data: rooms } = await supabase
          .from("rooms")
          .select("id, name")
          .eq("workspace_id", workspaceId)
          .limit(10);
        if (cancelled) return;
        setRows((rooms ?? []).map((r) => ({ kind: "room", id: r.id, title: r.name })));
        return;
      }
      const like = `%${needle}%`;
      const [rooms, tasks, msgs, decs] = await Promise.all([
        supabase
          .from("rooms")
          .select("id, name")
          .eq("workspace_id", workspaceId)
          .ilike("name", like)
          .limit(5),
        supabase
          .from("tasks")
          .select("id, title, room_id, status")
          .eq("workspace_id", workspaceId)
          .ilike("title", like)
          .limit(5),
        supabase
          .from("messages")
          .select("id, content, room_id")
          .eq("workspace_id", workspaceId)
          .ilike("content", like)
          .limit(5),
        supabase
          .from("decisions")
          .select("id, title, room_id")
          .eq("workspace_id", workspaceId)
          .ilike("title", like)
          .limit(5),
      ]);
      if (cancelled) return;
      setRows([
        ...(rooms.data ?? []).map((r): Row => ({ kind: "room", id: r.id, title: r.name })),
        ...(tasks.data ?? []).map((t): Row => ({
          kind: "task",
          id: t.id,
          title: t.title,
          sub: t.status,
          roomId: t.room_id,
        })),
        ...(msgs.data ?? []).map((m): Row => ({
          kind: "message",
          id: m.id,
          title: m.content.slice(0, 80),
          roomId: m.room_id,
        })),
        ...(decs.data ?? []).map((d): Row => ({
          kind: "decision",
          id: d.id,
          title: d.title,
          roomId: d.room_id,
        })),
      ]);
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [q, workspaceId, open]);

  function go(r: Row) {
    setOpen(false);
    if (r.kind === "room")
      navigate({ to: "/w/$slug/rooms/$roomId", params: { slug, roomId: r.id } });
    else if (r.roomId)
      navigate({ to: "/w/$slug/rooms/$roomId", params: { slug, roomId: r.roomId } });
  }

  const grouped = {
    room: rows.filter((r) => r.kind === "room"),
    task: rows.filter((r) => r.kind === "task"),
    message: rows.filter((r) => r.kind === "message"),
    decision: rows.filter((r) => r.kind === "decision"),
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Search rooms, tasks, messages, decisions…"
        value={q}
        onValueChange={setQ}
      />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        {grouped.room.length > 0 && (
          <CommandGroup heading="Rooms">
            {grouped.room.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)}>
                <Hash className="size-4 mr-2 text-zinc-500" />
                {r.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {grouped.task.length > 0 && (
          <CommandGroup heading="Tasks">
            {grouped.task.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)}>
                <ListChecks className="size-4 mr-2 text-zinc-500" />
                {r.title}
                <span className="ml-auto text-[10px] uppercase text-zinc-500">{r.sub}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {grouped.message.length > 0 && (
          <CommandGroup heading="Messages">
            {grouped.message.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)}>
                <MessageSquare className="size-4 mr-2 text-zinc-500" />
                {r.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {grouped.decision.length > 0 && (
          <CommandGroup heading="Decisions">
            {grouped.decision.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)}>
                <Pin className="size-4 mr-2 text-zinc-500" />
                {r.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
