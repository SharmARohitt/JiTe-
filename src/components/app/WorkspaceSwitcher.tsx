import { useMyWorkspaces } from "@/hooks/use-workspaces";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check, ChevronsUpDown, Plus, Sparkles } from "lucide-react";
import { initialsFromName } from "@/lib/jite-utils";
import { cn } from "@/lib/utils";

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
        <button
          className={cn(
            "w-full flex items-center gap-2.5 rounded-lg p-2 transition-colors group/ws",
            "hover:bg-white/[0.05] text-left",
          )}
        >
          {/* Workspace avatar */}
          <span
            className="size-7 rounded-lg grid place-items-center text-[11px] font-bold shrink-0 text-black"
            style={{
              background: "linear-gradient(135deg, oklch(0.85 0 0), oklch(0.65 0 0))",
            }}
          >
            {current ? initialsFromName(current.name) : "J²"}
          </span>

          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-zinc-200 truncate leading-none">
                  {current?.name ?? "Workspace"}
                </div>
                {current && (
                  <div className="text-[10px] text-zinc-600 capitalize mt-0.5 leading-none">
                    {current.workspace_type}
                  </div>
                )}
              </div>
              <ChevronsUpDown className="size-3.5 text-zinc-600 group-hover/ws:text-zinc-400 shrink-0 transition-colors" />
            </>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={4}
        className="w-60 p-1.5 border"
        style={{
          background: "oklch(0.12 0.005 265)",
          borderColor: "oklch(0.22 0.005 265)",
        }}
      >
        <div className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600 px-2 py-1.5">
          Your workspaces
        </div>

        <div className="max-h-56 overflow-y-auto space-y-0.5">
          {(workspaces ?? []).map((w) => (
            <button
              key={w.id}
              onClick={() => navigate({ to: "/w/$slug", params: { slug: w.slug } })}
              className={cn(
                "w-full flex items-center gap-2.5 rounded-lg p-2 text-left transition-colors",
                w.slug === currentSlug
                  ? "bg-white/[0.08] text-zinc-100"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200",
              )}
            >
              <span
                className="size-7 rounded-md grid place-items-center text-[11px] font-bold shrink-0 text-black"
                style={{
                  background: "linear-gradient(135deg, oklch(0.75 0 0), oklch(0.55 0 0))",
                }}
              >
                {initialsFromName(w.name)}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium truncate">{w.name}</div>
                <div className="text-[10px] text-zinc-600 capitalize">{w.role}</div>
              </div>
              {w.slug === currentSlug && <Check className="size-3.5 text-emerald-400 shrink-0" />}
            </button>
          ))}
        </div>

        <div className="border-t mt-1.5 pt-1.5" style={{ borderColor: "oklch(0.20 0.005 265)" }}>
          <Link
            to="/onboarding"
            className="flex items-center gap-2 rounded-lg p-2 text-xs text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.05] transition-colors"
          >
            <span
              className="size-7 rounded-md grid place-items-center"
              style={{ background: "oklch(0.16 0.005 265)" }}
            >
              <Plus className="size-3.5 text-zinc-400" />
            </span>
            New workspace
          </Link>
        </div>

        {/* Branding mark */}
        <div className="flex items-center gap-1.5 px-2 pt-1 pb-0.5">
          <Sparkles className="size-2.5 text-zinc-700" />
          <span className="text-[9px] text-zinc-700 font-mono tracking-widest">JiTe²</span>
        </div>
      </PopoverContent>
    </Popover>
  );
}
