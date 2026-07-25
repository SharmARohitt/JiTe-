import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useWorkspace } from "@/hooks/use-workspace";
import { useMyRole } from "@/hooks/use-workspaces";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Settings, Trash2, AlertTriangle, Save } from "lucide-react";
import { slugify } from "@/lib/jite-utils";
import type { Database } from "@/integrations/supabase/types";

type WorkspaceType = Database["public"]["Enums"]["workspace_type"];

export const Route = createFileRoute("/_authenticated/w/$slug/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { slug } = Route.useParams();
  const { data: ws } = useWorkspace(slug);
  const { data: myRole } = useMyRole(ws?.id);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const [name, setName] = useState(ws?.name ?? "");
  const [wsType, setWsType] = useState<WorkspaceType>(ws?.workspace_type ?? "other");
  const [saving, setSaving] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleting, setDeleting] = useState(false);

  // sync when ws loads
  if (ws && name === "" && ws.name) {
    setName(ws.name);
    setWsType(ws.workspace_type);
  }

  const isOwner = myRole === "owner";
  const canEdit = myRole === "owner" || myRole === "admin";

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!ws || !canEdit) return;
    if (name.trim().length < 2) return toast.error("Workspace name must be at least 2 characters");
    setSaving(true);
    try {
      const { error } = await supabase
        .from("workspaces")
        .update({ name: name.trim(), workspace_type: wsType, updated_at: new Date().toISOString() })
        .eq("id", ws.id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["workspace", slug] });
      qc.invalidateQueries({ queryKey: ["my-workspaces"] });
      toast.success("Settings saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function deleteWorkspace() {
    if (!ws || !isOwner) return;
    if (deleteInput !== ws.name) {
      toast.error("Workspace name doesn't match");
      return;
    }
    setDeleting(true);
    try {
      const { error } = await supabase.from("workspaces").delete().eq("id", ws.id);
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["my-workspaces"] });
      qc.removeQueries({ queryKey: ["workspace", slug] });
      toast.success("Workspace deleted");
      navigate({ to: "/app" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleting(false);
    }
  }

  if (!ws) return null;

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div
            className="size-9 rounded-xl grid place-items-center"
            style={{ background: "oklch(0.14 0.005 265)" }}
          >
            <Settings className="size-4 text-zinc-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-zinc-100">Workspace Settings</h1>
            <p className="text-xs text-zinc-600">Manage your workspace configuration</p>
          </div>
        </div>

        {/* General settings */}
        <section
          className="rounded-xl border p-5 space-y-5"
          style={{
            background: "oklch(0.10 0.004 265)",
            borderColor: "oklch(0.20 0.005 265)",
          }}
        >
          <div>
            <h2 className="text-sm font-semibold text-zinc-200">General</h2>
            <p className="text-xs text-zinc-600 mt-0.5">
              Basic workspace information
            </p>
          </div>

          <form onSubmit={saveSettings} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-zinc-400">Workspace name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!canEdit}
                className="border text-sm"
                style={{
                  background: "oklch(0.13 0.005 265)",
                  borderColor: "oklch(0.22 0.005 265)",
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-zinc-400">Workspace type</Label>
              <Select
                value={wsType}
                onValueChange={(v) => setWsType(v as WorkspaceType)}
                disabled={!canEdit}
              >
                <SelectTrigger
                  className="border text-sm"
                  style={{
                    background: "oklch(0.13 0.005 265)",
                    borderColor: "oklch(0.22 0.005 265)",
                  }}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  style={{
                    background: "oklch(0.12 0.005 265)",
                    borderColor: "oklch(0.22 0.005 265)",
                  }}
                  className="text-zinc-100"
                >
                  <SelectItem value="startup">Startup</SelectItem>
                  <SelectItem value="agency">Agency</SelectItem>
                  <SelectItem value="developer">Developer team</SelectItem>
                  <SelectItem value="freelancer">Freelancer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-zinc-400">Workspace slug</Label>
              <div
                className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                style={{
                  background: "oklch(0.12 0.005 265)",
                  borderColor: "oklch(0.20 0.005 265)",
                }}
              >
                <span className="text-zinc-600">jite.app/w/</span>
                <span className="text-zinc-400">{ws.slug}</span>
              </div>
              <p className="text-[11px] text-zinc-700">Slug cannot be changed after creation</p>
            </div>

            {canEdit && (
              <Button
                type="submit"
                disabled={saving}
                className="h-9 bg-zinc-200 hover:bg-white text-black text-sm font-medium"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin mr-2" />
                ) : (
                  <Save className="size-3.5 mr-2" />
                )}
                Save changes
              </Button>
            )}

            {!canEdit && (
              <p className="text-xs text-zinc-600">
                Only owners and admins can edit workspace settings.
              </p>
            )}
          </form>
        </section>

        {/* Current plan / info */}
        <section
          className="rounded-xl border p-5 space-y-3"
          style={{
            background: "oklch(0.10 0.004 265)",
            borderColor: "oklch(0.20 0.005 265)",
          }}
        >
          <h2 className="text-sm font-semibold text-zinc-200">Workspace info</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Created by", value: "You" },
              { label: "Your role", value: myRole ?? "—" },
              { label: "Workspace ID", value: ws.id.slice(0, 8) + "…" },
              { label: "Created", value: new Date(ws.created_at).toLocaleDateString() },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[10px] uppercase tracking-widest text-zinc-600">{item.label}</p>
                <p className="text-sm text-zinc-300 mt-0.5 capitalize">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Danger zone — owners only */}
        {isOwner && (
          <section
            className="rounded-xl border p-5 space-y-4"
            style={{
              background: "oklch(0.10 0.004 265)",
              borderColor: "oklch(0.35 0.15 25 / 0.4)",
            }}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-rose-400" />
              <h2 className="text-sm font-semibold text-rose-400">Danger Zone</h2>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Deleting this workspace is permanent and cannot be undone. All rooms, messages, tasks,
              decisions, and files will be deleted.
            </p>
            <div className="space-y-2">
              <Label className="text-xs text-zinc-500">
                Type <span className="text-zinc-300 font-mono">{ws.name}</span> to confirm
              </Label>
              <Input
                value={deleteInput}
                onChange={(e) => setDeleteInput(e.target.value)}
                placeholder={ws.name}
                className="border text-sm"
                style={{
                  background: "oklch(0.12 0.005 265)",
                  borderColor: "oklch(0.35 0.15 25 / 0.4)",
                }}
              />
            </div>
            <Button
              variant="ghost"
              onClick={deleteWorkspace}
              disabled={deleting || deleteInput !== ws.name}
              className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 h-9 text-sm border border-rose-900/40"
            >
              {deleting ? (
                <Loader2 className="size-3.5 animate-spin mr-2" />
              ) : (
                <Trash2 className="size-3.5 mr-2" />
              )}
              Delete workspace
            </Button>
          </section>
        )}
      </div>
    </div>
  );
}
