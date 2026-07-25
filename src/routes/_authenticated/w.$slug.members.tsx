import { createFileRoute } from "@tanstack/react-router";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { useWorkspaceInvitations } from "@/hooks/use-invitations";
import { useMyRole } from "@/hooks/use-workspaces";
import { InviteMemberDialog } from "@/components/app/InviteMemberDialog";
import { Button } from "@/components/ui/button";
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
import { formatRelativeTime, initialsFromName } from "@/lib/jite-utils";
import { Users, X, Copy, Mail } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { Database } from "@/integrations/supabase/types";

type Role = Database["public"]["Enums"]["workspace_role"];

export const Route = createFileRoute("/_authenticated/w/$slug/members")({
  component: MembersPage,
});

function MembersPage() {
  const { slug } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: members } = useWorkspaceMembers(ws?.id);
  const { data: invites } = useWorkspaceInvitations(ws?.id);
  const { data: myRole } = useMyRole(ws?.id);
  const { data: me } = useCurrentUser();
  const qc = useQueryClient();
  const canManage = myRole === "owner" || myRole === "admin";

  async function changeRole(userId: string, role: Role) {
    const { error } = await supabase
      .from("workspace_members")
      .update({ role })
      .eq("workspace_id", ws!.id)
      .eq("user_id", userId);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["members", ws!.id] });
    toast.success("Role updated");
  }

  async function removeMember(userId: string) {
    if (!confirm("Remove this member?")) return;
    const { error } = await supabase
      .from("workspace_members")
      .delete()
      .eq("workspace_id", ws!.id)
      .eq("user_id", userId);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["members", ws!.id] });
  }

  async function revoke(id: string) {
    const { error } = await supabase.from("invitations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["invitations", ws!.id] });
  }

  async function copyInvite(token: string) {
    await navigator.clipboard.writeText(`${window.location.origin}/invite/${token}`);
    toast.success("Invite link copied");
  }

  if (!ws) return null;

  return (
    <div className="p-6 md:p-10 overflow-y-auto h-full">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">Workspace</div>
            <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight mt-1 flex items-center gap-2">
              <Users className="size-5 text-zinc-400" /> Members
            </h1>
            <p className="text-sm text-zinc-500 mt-1">Manage who has access to {ws.name}.</p>
          </div>
          {canManage && <InviteMemberDialog workspaceId={ws.id} workspaceName={ws.name} />}
        </div>

        <section>
          <h2 className="text-sm font-medium text-zinc-300 mb-3">{members?.length ?? 0} members</h2>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 divide-y divide-zinc-900">
            {(members ?? []).map((m) => {
              const name = m.profiles?.full_name || m.profiles?.email || "Member";
              const isMe = m.user_id === me?.id;
              return (
                <div key={m.user_id} className="flex items-center gap-3 p-3">
                  <div className="size-9 rounded-full bg-zinc-800 grid place-items-center text-xs text-zinc-200 shrink-0">
                    {initialsFromName(name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-zinc-100 truncate">
                      {name}
                      {isMe && <span className="text-zinc-500 text-xs ml-2">(you)</span>}
                    </div>
                    <div className="text-xs text-zinc-500 truncate">{m.profiles?.email}</div>
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Joined {formatRelativeTime(m.joined_at)}
                  </div>
                  {canManage && !isMe ? (
                    <Select value={m.role} onValueChange={(v) => changeRole(m.user_id, v as Role)}>
                      <SelectTrigger className="w-28 bg-zinc-900 border-zinc-800 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                        <SelectItem value="owner">Owner</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="member">Member</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="text-xs uppercase tracking-wider text-zinc-400 w-28 text-center">
                      {m.role}
                    </div>
                  )}
                  {canManage && !isMe && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeMember(m.user_id)}
                      className="text-rose-400"
                    >
                      <X className="size-4" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {canManage && (
          <section>
            <h2 className="text-sm font-medium text-zinc-300 mb-3">Pending invitations</h2>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 divide-y divide-zinc-900">
              {(invites ?? []).filter((i) => i.status === "pending").length === 0 && (
                <div className="p-6 text-sm text-zinc-500 text-center">No pending invites.</div>
              )}
              {(invites ?? [])
                .filter((i) => i.status === "pending")
                .map((i) => (
                  <div key={i.id} className="flex items-center gap-3 p-3">
                    <div className="size-9 rounded-full bg-zinc-900 grid place-items-center">
                      <Mail className="size-4 text-zinc-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-zinc-100 truncate">{i.email}</div>
                      <div className="text-xs text-zinc-500 capitalize">
                        {i.role} · expires {formatRelativeTime(i.expires_at)}
                      </div>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => copyInvite(i.token)}>
                      <Copy className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => revoke(i.id)}
                      className="text-rose-400"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
            </div>
          </section>
        )}

        {(invites ?? []).filter((i) => i.status === "accepted").length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-zinc-300 mb-3">Recently accepted</h2>
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 divide-y divide-zinc-900">
              {(invites ?? [])
                .filter((i) => i.status === "accepted")
                .slice(0, 10)
                .map((i) => (
                  <div key={i.id} className="flex items-center gap-3 p-3">
                    <div className="size-9 rounded-full bg-emerald-900/30 grid place-items-center">
                      <Mail className="size-4 text-emerald-400" />
                    </div>
                    <div className="flex-1 text-sm text-zinc-100 truncate">{i.email}</div>
                    <div className="text-xs text-zinc-500">
                      Joined {formatRelativeTime(i.accepted_at ?? i.updated_at)}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
