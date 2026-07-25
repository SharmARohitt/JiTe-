import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Bell, Check } from "lucide-react";
import { useNotifications, markNotificationRead, markAllRead } from "@/hooks/use-notifications";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatRelativeTime } from "@/lib/jite-utils";
import { useQueryClient } from "@tanstack/react-query";

export function NotificationBell() {
  const { data: notifs } = useNotifications();
  const { data: user } = useCurrentUser();
  const qc = useQueryClient();
  const unread = (notifs ?? []).filter((n) => !n.read_at).length;

  async function handleClick(n: { id: string; link: string | null }) {
    await markNotificationRead(n.id);
    qc.invalidateQueries({ queryKey: ["notifications", user?.id] });
    if (n.link) {
      // notification links are full paths like /w/slug/rooms/roomId
      // use window.location for simplicity since these are absolute app paths
      window.location.href = n.link;
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="relative size-8 grid place-items-center rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 size-2 rounded-full bg-rose-400 ring-2 ring-zinc-950" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 bg-zinc-950 border-zinc-800 text-zinc-100 p-0">
        <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
          <div className="text-sm font-medium">Notifications</div>
          {unread > 0 && user && (
            <button
              onClick={async () => {
                await markAllRead(user.id);
                qc.invalidateQueries({ queryKey: ["notifications", user.id] });
              }}
              className="text-[11px] text-zinc-400 hover:text-zinc-100 flex items-center gap-1"
            >
              <Check className="size-3" /> Mark all read
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto divide-y divide-zinc-900">
          {(notifs ?? []).length === 0 && (
            <div className="p-6 text-center text-xs text-zinc-500">You're all caught up.</div>
          )}
          {(notifs ?? []).map((n) => (
            <button
              key={n.id}
              onClick={() => handleClick(n)}
              className={`w-full text-left p-3 hover:bg-zinc-900/50 ${!n.read_at ? "bg-zinc-900/30" : ""}`}
            >
              <div className="flex items-start gap-2">
                {!n.read_at && (
                  <span className="mt-1.5 size-1.5 rounded-full bg-zinc-100 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-zinc-100">{n.title}</div>
                  {n.body && <div className="text-xs text-zinc-500 truncate mt-0.5">{n.body}</div>}
                  <div className="text-[10px] text-zinc-600 mt-1">
                    {formatRelativeTime(n.created_at)}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
