import { createFileRoute } from "@tanstack/react-router";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { RoomBoard } from "@/components/app/RoomBoard";

export const Route = createFileRoute("/_authenticated/w/$slug/tasks")({
  component: MyTasksPage,
});

function MyTasksPage() {
  const { slug } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: members } = useWorkspaceMembers(ws?.id);
  if (!ws) return null;
  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-zinc-900 px-6 py-4">
        <h1 className="text-lg font-semibold text-zinc-100">All tasks</h1>
        <p className="text-xs text-zinc-500">Every task across every room in this workspace.</p>
      </div>
      <div className="flex-1 min-h-0">
        <RoomBoard workspaceId={ws.id} members={members ?? []} />
      </div>
    </div>
  );
}
