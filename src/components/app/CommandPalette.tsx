import { useEffect, useState, useCallback } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import {
  Hash,
  ListChecks,
  MessageSquare,
  Pin,
  Settings,
  Users,
  Plus,
  Mail,
  Bell,
  Home,
  Activity,
  ArrowRight,
} from "lucide-react";

type Row = {
  kind: "room" | "task" | "message" | "decision" | "action";
  id: string;
  title: string;
  sub?: string;
  roomId?: string | null;
  action?: () => void;
};

export function CommandPalette({
  workspaceId,
  slug,
  onInvite,
  onCreateRoom,
  onCreateTask,
}: {
  workspaceId: string;
  slug: string;
  onInvite?: () => void;
  onCreateRoom?: () => void;
  onCreateTask?: () => void;
}) {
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

  const search = useCallback(async () => {
    const needle = q.trim();

    if (needle.length < 2) {
      const { data: rooms } = await supabase
        .from("rooms")
        .select("id, name")
        .eq("workspace_id", workspaceId)
        .limit(8);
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
        .limit(4),
      supabase
        .from("decisions")
        .select("id, title, room_id")
        .eq("workspace_id", workspaceId)
        .ilike("title", like)
        .limit(4),
    ]);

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
  }, [q, workspaceId]);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!cancelled) await search();
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, open]);

  function go(r: Row) {
    setOpen(false);
    setQ("");
    if (r.action) {
      r.action();
      return;
    }
    if (r.kind === "room")
      navigate({ to: "/w/$slug/rooms/$roomId", params: { slug, roomId: r.id } });
    else if (r.roomId)
      navigate({ to: "/w/$slug/rooms/$roomId", params: { slug, roomId: r.roomId } });
  }

  function nav(to: string) {
    setOpen(false);
    setQ("");
    navigate({ to: to as Parameters<typeof navigate>[0]["to"] });
  }

  const navActions: Row[] = [
    {
      kind: "action",
      id: "nav-dashboard",
      title: "Go to Dashboard",
      sub: "Home",
      action: () => nav("/w/$slug" as never),
    },
    {
      kind: "action",
      id: "nav-tasks",
      title: "View all tasks",
      sub: "Board",
      action: () => navigate({ to: "/w/$slug/tasks", params: { slug } }),
    },
    {
      kind: "action",
      id: "nav-activity",
      title: "Activity timeline",
      sub: "Activity",
      action: () => navigate({ to: "/w/$slug/activity", params: { slug } }),
    },
    {
      kind: "action",
      id: "nav-decisions",
      title: "Decisions log",
      sub: "Decisions",
      action: () => navigate({ to: "/w/$slug/decisions", params: { slug } }),
    },
    {
      kind: "action",
      id: "nav-members",
      title: "Manage members",
      sub: "Members",
      action: () => navigate({ to: "/w/$slug/members", params: { slug } }),
    },
    {
      kind: "action",
      id: "nav-settings",
      title: "Workspace settings",
      sub: "Settings",
      action: () => navigate({ to: "/w/$slug/settings", params: { slug } }),
    },
  ];

  const createActions: Row[] = [
    ...(onCreateRoom
      ? [{ kind: "action" as const, id: "create-room", title: "Create new room", sub: "Room", action: onCreateRoom }]
      : []),
    ...(onCreateTask
      ? [{ kind: "action" as const, id: "create-task", title: "Create new task", sub: "Task", action: onCreateTask }]
      : []),
    ...(onInvite
      ? [{ kind: "action" as const, id: "invite", title: "Invite team member", sub: "Invite", action: onInvite }]
      : []),
  ];

  const grouped = {
    room: rows.filter((r) => r.kind === "room"),
    task: rows.filter((r) => r.kind === "task"),
    message: rows.filter((r) => r.kind === "message"),
    decision: rows.filter((r) => r.kind === "decision"),
  };

  const hasResults =
    grouped.room.length > 0 ||
    grouped.task.length > 0 ||
    grouped.message.length > 0 ||
    grouped.decision.length > 0;

  const ACTION_ICONS: Record<string, React.FC<{ className?: string }>> = {
    "nav-dashboard": Home,
    "nav-tasks": ListChecks,
    "nav-activity": Activity,
    "nav-decisions": Pin,
    "nav-members": Users,
    "nav-settings": Settings,
    "create-room": Plus,
    "create-task": Plus,
    invite: Mail,
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Search rooms, tasks, messages… or type a command"
        value={q}
        onValueChange={setQ}
      />
      <CommandList>
        <CommandEmpty>No results found for "{q}".</CommandEmpty>

        {/* Quick actions — always visible */}
        {!hasResults && (
          <>
            <CommandGroup heading="Navigate">
              {navActions.map((a) => {
                const Icon = ACTION_ICONS[a.id] ?? ArrowRight;
                return (
                  <CommandItem key={a.id} onSelect={() => go(a)} className="gap-2">
                    <Icon className="size-3.5 text-zinc-500" />
                    <span>{a.title}</span>
                    <span className="ml-auto text-[10px] text-zinc-600">{a.sub}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>

            {createActions.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Create">
                  {createActions.map((a) => {
                    const Icon = ACTION_ICONS[a.id] ?? Plus;
                    return (
                      <CommandItem key={a.id} onSelect={() => go(a)} className="gap-2">
                        <Icon className="size-3.5 text-zinc-500" />
                        <span>{a.title}</span>
                        <span className="ml-auto text-[10px] text-zinc-600">{a.sub}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </>
            )}
          </>
        )}

        {/* Search results */}
        {grouped.room.length > 0 && (
          <CommandGroup heading="Rooms">
            {grouped.room.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)} className="gap-2">
                <Hash className="size-3.5 text-zinc-500" />
                {r.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {grouped.task.length > 0 && (
          <CommandGroup heading="Tasks">
            {grouped.task.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)} className="gap-2">
                <ListChecks className="size-3.5 text-zinc-500" />
                <span className="flex-1 truncate">{r.title}</span>
                <span className="ml-auto text-[10px] uppercase text-zinc-600">{r.sub}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {grouped.message.length > 0 && (
          <CommandGroup heading="Messages">
            {grouped.message.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)} className="gap-2">
                <MessageSquare className="size-3.5 text-zinc-500" />
                <span className="flex-1 truncate text-xs">{r.title}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {grouped.decision.length > 0 && (
          <CommandGroup heading="Decisions">
            {grouped.decision.map((r) => (
              <CommandItem key={r.id} onSelect={() => go(r)} className="gap-2">
                <Pin className="size-3.5 text-zinc-500" />
                {r.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {/* Inline search hint */}
        {hasResults && createActions.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              {createActions.map((a) => {
                const Icon = ACTION_ICONS[a.id] ?? Plus;
                return (
                  <CommandItem key={a.id} onSelect={() => go(a)} className="gap-2">
                    <Icon className="size-3.5 text-zinc-500" />
                    {a.title}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}
      </CommandList>
      <div className="flex items-center gap-4 px-3 py-2 border-t" style={{ borderColor: "oklch(0.18 0.005 265)" }}>
        <span className="text-[10px] text-zinc-700 flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded text-[9px] font-mono" style={{ background: "oklch(0.16 0.005 265)" }}>↑↓</kbd> navigate
        </span>
        <span className="text-[10px] text-zinc-700 flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded text-[9px] font-mono" style={{ background: "oklch(0.16 0.005 265)" }}>↵</kbd> select
        </span>
        <span className="text-[10px] text-zinc-700 flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded text-[9px] font-mono" style={{ background: "oklch(0.16 0.005 265)" }}>esc</kbd> close
        </span>
        <Bell className="size-3 text-zinc-700 ml-auto" />
      </div>
    </CommandDialog>
  );
}
