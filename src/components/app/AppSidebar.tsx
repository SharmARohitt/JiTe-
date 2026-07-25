import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { Home, ListChecks, Activity, Pin, Settings, Plus, LogOut, Hash, Users } from "lucide-react";
import { useWorkspace, useWorkspaceRooms } from "@/hooks/use-workspace";
import { useCurrentProfile } from "@/hooks/use-current-user";
import { CreateRoomDialog } from "./CreateRoomDialog";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { initialsFromName } from "@/lib/jite-utils";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";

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
    { title: "My tasks", url: `/w/${slug}/tasks`, icon: ListChecks },
    { title: "Activity", url: `/w/${slug}/activity`, icon: Activity },
    { title: "Decisions", url: `/w/${slug}/decisions`, icon: Pin },
    { title: "Members", url: `/w/${slug}/members`, icon: Users },
    { title: "Settings", url: `/w/${slug}/settings`, icon: Settings },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-zinc-900 bg-zinc-950">
      <SidebarHeader className="border-b border-zinc-900 p-3">
        <WorkspaceSwitcher currentSlug={slug} collapsed={collapsed} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((n) => (
                <SidebarMenuItem key={n.title}>
                  <SidebarMenuButton asChild>
                    <Link
                      to={n.url}
                      activeOptions={{ exact: n.exact }}
                      activeProps={{ className: "bg-zinc-900 text-zinc-100" }}
                      className="text-zinc-400 hover:text-zinc-100"
                    >
                      <n.icon className="size-4" />
                      {!collapsed && <span>{n.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between text-zinc-500">
            {!collapsed && <span>Rooms</span>}
            {ws && (
              <CreateRoomDialog
                workspaceId={ws.id}
                slug={slug}
                trigger={
                  <button className="ml-auto p-1 text-zinc-500 hover:text-zinc-100">
                    <Plus className="size-3.5" />
                  </button>
                }
              />
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {(rooms ?? []).map((r) => {
                const active = params.roomId === r.id;
                return (
                  <SidebarMenuItem key={r.id}>
                    <SidebarMenuButton asChild isActive={active}>
                      <Link
                        to="/w/$slug/rooms/$roomId"
                        params={{ slug, roomId: r.id }}
                        className="text-zinc-400 hover:text-zinc-100"
                      >
                        <Hash className="size-4" />
                        {!collapsed && <span className="truncate">{r.name}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              {rooms && rooms.length === 0 && !collapsed && (
                <div className="px-3 py-2 text-xs text-zinc-600">No rooms yet</div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-zinc-900 p-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="size-8 rounded-full bg-zinc-800 grid place-items-center text-xs text-zinc-200 shrink-0">
            {initialsFromName(profile?.full_name, profile?.email)}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-zinc-100 truncate">
                {profile?.full_name || profile?.email}
              </div>
              <div className="text-[10px] text-zinc-500 truncate">{profile?.email}</div>
            </div>
          )}
          {!collapsed && (
            <Button
              size="icon"
              variant="ghost"
              className="size-7 text-zinc-500 hover:text-zinc-100"
              onClick={signOut}
              title="Sign out"
            >
              <LogOut className="size-4" />
            </Button>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
