import { useState } from "react";
import { Bell, Check, CheckCheck, X, ListChecks, MessageSquare, Users, Pin, ArrowRight } from "lucide-react";
import { useNotifications, markNotificationRead, markAllRead } from "@/hooks/use-notifications";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatRelativeTime } from "@/lib/jite-utils";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const TYPE_ICON: Record<string, React.FC<{ className?: string }>> = {
  "task.assigned": ListChecks,
  "task.commented": MessageSquare,
  "member.joined": Users,
  "decision.created": Pin,
  "task.status_changed": ListChecks,
};

const TYPE_COLOR: Record<string, string> = {
  "task.assigned": "text-sky-400 bg-sky-950/40",
  "task.commented": "text-violet-400 bg-violet-950/40",
  "member.joined": "text-emerald-400 bg-emerald-950/40",
  "decision.created": "text-amber-400 bg-amber-950/40",
  "task.status_changed": "text-zinc-300 bg-zinc-800/60",
};

export function NotificationBell() {
  const { data: notifs } = useNotifications();
  const { data: user } = useCurrentUser();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const unread = (notifs ?? []).filter((n) => !n.read_at).length;

  async function handleClick(n: { id: string; link: string | null; read_at: string | null }) {
    if (!n.read_at) {
      await markNotificationRead(n.id);
      qc.invalidateQueries({ queryKey: ["notifications", user?.id] });
    }
    if (n.link) window.location.href = n.link;
    setOpen(false);
  }

  async function handleMarkAll() {
    if (!user) return;
    await markAllRead(user.id);
    qc.invalidateQueries({ queryKey: ["notifications", user.id] });
  }

  return (
    <div className="relative">
      {/* Bell trigger */}
      <button
        onClick={() => setOpen((p) => !p)}
        className={cn(
          "relative size-8 flex items-center justify-center rounded-lg transition-colors",
          open
            ? "bg-white/[0.08] text-zinc-200"
            : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05]",
        )}
        aria-label="Notifications"
      >
        <Bell className="size-4" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 flex items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-black">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

          {/* Notification panel */}
          <div
            className="absolute right-0 top-10 z-50 w-80 rounded-xl border shadow-2xl overflow-hidden"
            style={{
              background: "oklch(0.10 0.004 265)",
              borderColor: "oklch(0.22 0.005 265)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.7)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: "oklch(0.18 0.005 265)" }}
            >
              <div className="flex items-center gap-2">
                <Bell className="size-3.5 text-zinc-400" />
                <span className="text-sm font-semibold text-zinc-200">Notifications</span>
                {unread > 0 && (
                  <span className="text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1.5 py-0.5 rounded-full">
                    {unread} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unread > 0 && (
                  <button
                    onClick={handleMarkAll}
                    title="Mark all as read"
                    className="size-7 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.06] transition-colors"
                  >
                    <CheckCheck className="size-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="size-7 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-[420px] overflow-y-auto">
              {(notifs ?? []).length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                  <div
                    className="size-10 rounded-xl border grid place-items-center mb-3"
                    style={{
                      background: "oklch(0.14 0.005 265)",
                      borderColor: "oklch(0.22 0.005 265)",
                    }}
                  >
                    <Bell className="size-4 text-zinc-600" />
                  </div>
                  <p className="text-xs font-medium text-zinc-400">All caught up</p>
                  <p className="text-[11px] text-zinc-600 mt-0.5">
                    New notifications will appear here
                  </p>
                </div>
              ) : (
                (notifs ?? []).map((n) => {
                  const Icon = TYPE_ICON[n.type] ?? Bell;
                  const colorClass = TYPE_COLOR[n.type] ?? "text-zinc-400 bg-zinc-800/60";
                  const isUnread = !n.read_at;
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleClick(n)}
                      className={cn(
                        "w-full text-left px-4 py-3 flex gap-3 transition-colors group border-b last:border-b-0",
                        isUnread ? "bg-white/[0.03]" : "hover:bg-white/[0.02]",
                        "hover:bg-white/[0.05]",
                      )}
                      style={{ borderColor: "oklch(0.15 0.005 265)" }}
                    >
                      {/* Icon */}
                      <div
                        className={cn(
                          "size-8 rounded-lg grid place-items-center shrink-0 mt-0.5",
                          colorClass,
                        )}
                      >
                        <Icon className="size-3.5" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={cn(
                              "text-xs font-medium leading-snug",
                              isUnread ? "text-zinc-100" : "text-zinc-400",
                            )}
                          >
                            {n.title}
                          </p>
                          {isUnread && (
                            <span className="size-1.5 rounded-full bg-sky-400 shrink-0 mt-1.5" />
                          )}
                        </div>
                        {n.body && (
                          <p className="text-[11px] text-zinc-600 truncate mt-0.5 leading-relaxed">
                            {n.body}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[10px] text-zinc-700">
                            {formatRelativeTime(n.created_at)}
                          </span>
                          {n.link && (
                            <span className="text-[10px] text-zinc-600 group-hover:text-zinc-400 flex items-center gap-0.5 transition-colors">
                              View <ArrowRight className="size-2.5" />
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {(notifs ?? []).length > 0 && (
              <div
                className="px-4 py-2.5 border-t flex items-center justify-between"
                style={{ borderColor: "oklch(0.18 0.005 265)" }}
              >
                <span className="text-[10px] text-zinc-600">
                  {(notifs ?? []).length} notification{(notifs ?? []).length !== 1 ? "s" : ""}
                </span>
                {unread > 0 && (
                  <button
                    onClick={handleMarkAll}
                    className="text-[10px] text-zinc-500 hover:text-zinc-200 flex items-center gap-1 transition-colors"
                  >
                    <Check className="size-3" /> Mark all read
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
