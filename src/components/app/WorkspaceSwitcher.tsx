import { useMyWorkspaces } from "@/hooks/use-workspaces";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { initialsFromName } from "@/lib/jite-utils";

export function WorkspaceSwitcher({
  currentSlug,
  collapsed,
}: {
  currentSlug: string;
  collapsed: boolean;
}) {
  const { data: workspaces } = useMyWorkspaces();
  const navigate = useNavigate();
  const current = workspaces?.find((w) => w.slug === currentSlug);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="w-full flex items-center gap-2 rounded-md hover:bg-zinc-900/60 p-1.5 min-w-0 text-left group">
          <span className="size-7 rounded-md bg-gradient-to-br from-zinc-100 to-zinc-400 grid place-items-center text-black text-xs font-bold shrink-0">
            {current ? initialsFromName(current.name) : "J²"}
          </span>
          {!collapsed && (
            <>
              <span className="text-sm font-semibold text-zinc-100 truncate flex-1">
                {current?.name ?? "Workspace"}
              </span>
              <ChevronsUpDown className="size-3.5 text-zinc-500 group-hover:text-zinc-300 shrink-0" />
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 bg-zinc-950 border-zinc-800 text-zinc-100 p-1">
        <div className="text-[10px] uppercase tracking-wider text-zinc-500 px-2 py-1.5">
          Your workspaces
        </div>
        <div className="max-h-64 overflow-y-auto">
          {(workspaces ?? []).map((w) => (
            <button
              key={w.id}
              onClick={() => navigate({ to: "/w/$slug", params: { slug: w.slug } })}
              className="w-full flex items-center gap-2 rounded-md hover:bg-zinc-900 p-2 text-left"
            >
              <span className="size-7 rounded-md bg-zinc-800 grid place-items-center text-[11px] text-zinc-200 shrink-0">
                {initialsFromName(w.name)}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-zinc-100 truncate">{w.name}</div>
                <div className="text-[10px] text-zinc-500 capitalize">{w.role}</div>
              </div>
              {w.slug === currentSlug && <Check className="size-4 text-emerald-400" />}
            </button>
          ))}
        </div>
        <div className="border-t border-zinc-800 mt-1 pt-1">
          <Link
            to="/onboarding"
            className="flex items-center gap-2 rounded-md hover:bg-zinc-900 p-2 text-sm text-zinc-300"
          >
            <Plus className="size-4" /> New workspace
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
