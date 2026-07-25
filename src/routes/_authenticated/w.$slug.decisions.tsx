import { createFileRoute } from "@tanstack/react-router";
import { useWorkspace } from "@/hooks/use-workspace";
import { RoomDecisions } from "@/components/app/RoomDecisions";

export const Route = createFileRoute("/_authenticated/w/$slug/decisions")({
  component: DecisionsPage,
});

function DecisionsPage() {
  const { slug } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  if (!ws) return null;
  return (
    <div className="h-full overflow-y-auto">
      <div className="border-b border-zinc-900 px-6 py-4">
        <h1 className="text-lg font-semibold text-zinc-100">Decisions</h1>
        <p className="text-xs text-zinc-500">All pinned decisions across every room.</p>
      </div>
      <RoomDecisions workspaceId={ws.id} />
    </div>
  );
}
