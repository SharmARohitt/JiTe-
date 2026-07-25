import { createFileRoute } from "@tanstack/react-router";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { initialsFromName } from "@/lib/jite-utils";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/app/EmptyState";

export const Route = createFileRoute("/_authenticated/w/$slug/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { slug } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: members } = useWorkspaceMembers(ws?.id);
  if (!ws) return null;
  return (
    <div className="h-full overflow-y-auto">
      <div className="border-b border-zinc-900 px-6 py-4">
        <h1 className="text-lg font-semibold text-zinc-100">Settings</h1>
        <p className="text-xs text-zinc-500">Workspace details and members.</p>
      </div>
      <div className="max-w-3xl mx-auto p-6 space-y-8">
        <section className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5">
          <div className="text-xs uppercase tracking-wider text-zinc-500">Workspace</div>
          <div className="text-lg font-semibold text-zinc-100 mt-1">{ws.name}</div>
          <div className="text-xs text-zinc-500 mt-0.5">
            {ws.workspace_type} · /w/{ws.slug}
          </div>
        </section>
        <section>
          <h2 className="text-sm font-medium text-zinc-300 mb-3 flex items-center gap-2">
            <Users className="size-4" /> Members
          </h2>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 divide-y divide-zinc-900">
            {members && members.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No members yet"
                description="Invitations will show up here soon."
              />
            ) : (
              (members ?? []).map((m) => (
                <div key={m.user_id} className="flex items-center gap-3 p-3">
                  <div className="size-8 rounded-full bg-zinc-800 grid place-items-center text-xs text-zinc-200">
                    {initialsFromName(m.profiles?.full_name, m.profiles?.email)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-zinc-100 truncate">
                      {m.profiles?.full_name || m.profiles?.email}
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate">{m.profiles?.email}</div>
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">{m.role}</div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
