import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Rocket, Building2, Code2, User, Layers } from "lucide-react";
import { slugify } from "@/lib/jite-utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  component: OnboardingPage,
});

const TYPES = [
  { id: "startup", label: "Startup", icon: Rocket, blurb: "Fast-moving product team" },
  { id: "agency", label: "Agency", icon: Building2, blurb: "Client work, multiple projects" },
  { id: "developer", label: "Developer team", icon: Code2, blurb: "Engineering-first workflow" },
  { id: "freelancer", label: "Freelancer", icon: User, blurb: "Solo operator" },
  { id: "other", label: "Other", icon: Layers, blurb: "Something else" },
] as const;

function OnboardingPage() {
  const [name, setName] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]["id"]>("startup");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function createWorkspace(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error("Give your workspace a name");
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user;
      if (!user) throw new Error("Not signed in");

      const slug = slugify(name);

      // Insert workspace WITHOUT chaining .select() — this avoids the RLS race
      // where PostgREST tries to SELECT the new row before the membership trigger
      // has committed (PgBouncer transaction mode breaks trigger visibility).
      const { error: wsErr } = await supabase
        .from("workspaces")
        .insert({ name: name.trim(), slug, workspace_type: type, created_by: user.id });

      if (wsErr) {
        // Slug collision (23505) — generate a new suffix and retry once
        if (wsErr.code === "23505") {
          const retrySlug = slugify(name);
          const { error: retryErr } = await supabase
            .from("workspaces")
            .insert({ name: name.trim(), slug: retrySlug, workspace_type: type, created_by: user.id });
          if (retryErr) throw retryErr;
          toast.success("Workspace ready");
          navigate({ to: "/w/$slug", params: { slug: retrySlug } });
          return;
        }
        throw wsErr;
      }

      // We know the slug — navigate directly.
      // useWorkspace() has retry logic in case membership isn't visible yet.
      toast.success("Workspace ready");
      navigate({ to: "/w/$slug", params: { slug } });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[createWorkspace]", err);
      toast.error(msg || "Failed to create workspace");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 size-[520px] bg-zinc-500/[0.05] blur-[140px] rounded-full pointer-events-none" />
      <form onSubmit={createWorkspace} className="w-full max-w-2xl relative">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 ring-1 ring-zinc-800 text-[11px] font-medium tracking-wider uppercase text-zinc-500 mb-4">
            Step 1 of 1
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Create your workspace
          </h1>
          <p className="text-zinc-500 mt-2">
            This is where your team will chat, decide, and execute.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md p-8 space-y-8">
          <div className="space-y-2">
            <Label htmlFor="ws-name" className="text-zinc-300">
              Workspace name
            </Label>
            <Input
              id="ws-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme HQ"
              className="bg-zinc-900/60 border-zinc-800 text-lg py-5"
              autoFocus
            />
          </div>
          <div className="space-y-3">
            <Label className="text-zinc-300">What best describes your team?</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {TYPES.map((t) => {
                const Icon = t.icon;
                const active = type === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setType(t.id)}
                    className={`text-left rounded-xl border p-4 transition-colors ${active ? "border-zinc-100 bg-zinc-100/5" : "border-zinc-800 hover:border-zinc-700 bg-zinc-950/60"}`}
                  >
                    <Icon className="size-5 text-zinc-300 mb-2" />
                    <div className="text-sm font-medium text-zinc-100">{t.label}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">{t.blurb}</div>
                  </button>
                );
              })}
            </div>
          </div>
          <Button
            disabled={loading}
            className="w-full bg-zinc-100 text-black hover:bg-white py-6 text-base"
          >
            {loading && <Loader2 className="size-4 animate-spin mr-2" />}
            Create workspace
          </Button>
        </div>
      </form>
    </div>
  );
}
