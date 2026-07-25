import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Home,
  ListChecks,
  Activity,
  Pin,
  Settings,
  Plus,
  LogOut,
  Hash,
  Users,
  ChevronRight,
} from "lucide-react";
import { useWorkspace, useWorkspaceRooms } from "@/hooks/use-workspace";
import { useCurrentProfile } from "@/hooks/use-current-user";
import { CreateRoomDialog } from "./CreateRoomDialog";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { initialsFromName } from "@/lib/jite-utils";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { cn } from "@/lib/utils";

export function AppSidebar({ slug }: { slug: string }) {
  const { data: ws } = useWorkspace(slug);
  const { data: rooms } = useWorkspaceRooms(ws?.id);
  const { data: profile } = useCurrentProfile();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const navigate = useNavigate();
  const qc = useQueryClient();
  const params = useParams({ strict: false }) as { roomId?: string };

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
  }

  const nav = [
    { title: "Dashboard", url: `/w/${slug}`, icon: Home, exact: true },
    { title: "Tasks", url: `/w/${slug}/tasks`, icon: ListChecks },
    { title: "Activity", url: `/w/${slug}/activity`, icon: Activity },
    { title: "Decisions", url: `/w/${slug}/decisions`, icon: Pin },
    { title: "Members", url: `/w/${slug}/members`, icon: Users },
    { title: "Settings", url: `/w/${slug}/settings`, icon: Settings },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-white/[0.04]">
      {/* Header — workspace switcher */}
      <SidebarHeader className="border-b border-white/[0.04] px-2 py-2">
        <WorkspaceSwitcher currentSlug={slug} collapsed={collapsed} />
      </SidebarHeader>

      <SidebarContent className="px-1.5 py-2 gap-0">
        {/* Primary nav */}
        <SidebarGroup className="p-0 mb-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {nav.map((n) => (
                <SidebarMenuItem key={n.title}>
                  <Link
                    to={n.url}
                    activeOptions={{ exact: n.exact }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium transition-colors duration-100",
                      "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05]",
                      "[&.active]:text-zinc-100 [&.active]:bg-white/[0.07]",
                    )}
                    activeProps={{ className: "active" }}
                  >
                    <n.icon className="size-4 shrink-0" />
                    {!collapsed && <span>{n.title}</span>}
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Divider */}
        {!collapsed && <div className="mx-2 my-1 h-px bg-white/[0.05]" />}

        {/* Rooms */}
        <SidebarGroup className="p-0">
          {!collapsed && (
            <div className="flex items-center justify-between px-2 mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                Rooms
              </span>
              {ws && (
                <CreateRoomDialog
                  workspaceId={ws.id}
                  slug={slug}
                  trigger={
                    <button className="size-5 flex items-center justify-center rounded text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.06] transition-colors">
                      <Plus className="size-3.5" />
                    </button>
                  }
                />
              )}
            </div>
          )}
          {collapsed && ws && (
            <div className="flex justify-center mb-1">
              <CreateRoomDialog
                workspaceId={ws.id}
                slug={slug}
                trigger={
                  <button className="size-8 flex items-center justify-center rounded text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.06] transition-colors">
                    <Plus className="size-3.5" />
                  </button>
                }
              />
            </div>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {(rooms ?? []).map((r) => {
                const active = params.roomId === r.id;
                return (
                  <SidebarMenuItem key={r.id}>
                    <Link
                      to="/w/$slug/rooms/$roomId"
                      params={{ slug, roomId: r.id }}
                      className={cn(
                        "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors duration-100 group/room",
                        active
                          ? "bg-white/[0.08] text-zinc-100"
                          : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05]",
                      )}
                    >
                      <Hash
                        className={cn(
                          "size-3.5 shrink-0 transition-colors",
                          active ? "text-zinc-400" : "text-zinc-600 group-hover/room:text-zinc-400",
                        )}
                      />
                      {!collapsed && <span className="truncate flex-1 font-medium">{r.name}</span>}
                      {!collapsed && active && (
                        <ChevronRight className="size-3 text-zinc-600 ml-auto shrink-0" />
                      )}
                    </Link>
                  </SidebarMenuItem>
                );
              })}
              {rooms && rooms.length === 0 && !collapsed && (
                <div className="px-2 py-3 text-xs text-zinc-600 italic">No rooms yet</div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer — user + sign out */}
      <SidebarFooter className="border-t border-white/[0.04] p-2">
        <div className="flex items-center gap-2 min-w-0 group/user">
          <div className="size-7 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 ring-1 ring-white/10 grid place-items-center text-[11px] font-semibold text-zinc-200 shrink-0">
            {initialsFromName(profile?.full_name, profile?.email)}
          </div>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-zinc-200 truncate leading-none mb-0.5">
                  {profile?.full_name || profile?.email?.split("@")[0]}
                </div>
                <div className="text-[10px] text-zinc-600 truncate">{profile?.email}</div>
              </div>
              <button
                onClick={signOut}
                title="Sign out"
                className="size-6 flex items-center justify-center rounded text-zinc-600 hover:text-rose-400 hover:bg-rose-950/30 transition-colors opacity-0 group-hover/user:opacity-100"
              >
                <LogOut className="size-3.5" />
              </button>
            </>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
