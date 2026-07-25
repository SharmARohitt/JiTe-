import { useRef, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, File as FileIcon, Trash2, Download, Loader2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/jite-utils";
import { EmptyState } from "./EmptyState";

function formatSize(n: number | null) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function RoomFiles({ workspaceId, roomId }: { workspaceId: string; roomId: string }) {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const { data: files } = useQuery({
    queryKey: ["files", roomId],
    queryFn: async () => {
      const { data } = await supabase
        .from("files")
        .select("*")
        .eq("room_id", roomId)
        .order("created_at", { ascending: false });
      const rows = data ?? [];
      const uploaderIds = Array.from(new Set(rows.map((r) => r.uploader_id)));
      const { data: profs } = uploaderIds.length
        ? await supabase.from("profiles").select("id, full_name, email").in("id", uploaderIds)
        : { data: [] as Array<{ id: string; full_name: string | null; email: string | null }> };
      const map = new Map((profs ?? []).map((p) => [p.id, p]));
      return rows.map((r) => ({ ...r, uploader: map.get(r.uploader_id) ?? null }));
    },
  });

  // Realtime: files uploaded by others appear immediately
  useEffect(() => {
    const ch = supabase
      .channel(`files-room-${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "files", filter: `room_id=eq.${roomId}` },
        () => qc.invalidateQueries({ queryKey: ["files", roomId] }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [roomId, qc]);

  async function handleFile(f: File) {
    setUploading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const uid = sessionData.session?.user.id;
      if (!uid) throw new Error("Not signed in");
      const path = `${workspaceId}/${roomId}/${crypto.randomUUID()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const up = await supabase.storage.from("files").upload(path, f, { contentType: f.type });
      if (up.error) throw up.error;
      const { error } = await supabase.from("files").insert({
        workspace_id: workspaceId,
        room_id: roomId,
        uploader_id: uid,
        bucket: "files",
        path,
        name: f.name,
        mime_type: f.type,
        size_bytes: f.size,
      });
      if (error) throw error;
      qc.invalidateQueries({ queryKey: ["files", roomId] });
      toast.success("Uploaded");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function openFile(path: string) {
    const { data, error } = await supabase.storage.from("files").createSignedUrl(path, 60);
    if (error || !data) return toast.error("Cannot open");
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function remove(id: string, path: string) {
    if (!confirm("Delete file?")) return;
    const { error } = await supabase.from("files").delete().eq("id", id);
    if (error) return toast.error(error.message);
    await supabase.storage.from("files").remove([path]);
    qc.invalidateQueries({ queryKey: ["files", roomId] });
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-zinc-300">Files</h2>
        <div>
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <Button
            size="sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="bg-zinc-100 text-black hover:bg-white"
          >
            {uploading ? (
              <Loader2 className="size-4 mr-1 animate-spin" />
            ) : (
              <Upload className="size-4 mr-1" />
            )}
            Upload
          </Button>
        </div>
      </div>
      {files && files.length === 0 ? (
        <EmptyState
          icon={FileIcon}
          title="No files yet"
          description="Upload files to share them with everyone in this room."
        />
      ) : (
        <div className="rounded-xl border border-zinc-800 divide-y divide-zinc-900 bg-zinc-950/60">
          {(files ?? []).map((f) => (
            <div key={f.id} className="flex items-center gap-3 p-3">
              <div className="size-9 rounded-md bg-zinc-900 grid place-items-center">
                <FileIcon className="size-4 text-zinc-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-zinc-100 truncate">{f.name}</div>
                <div className="text-[11px] text-zinc-500">
                  {formatSize(f.size_bytes)} ·{" "}
                  {f.uploader?.full_name || f.uploader?.email || "Member"} ·{" "}
                  {formatRelativeTime(f.created_at)}
                </div>
              </div>
              <Button size="sm" variant="ghost" onClick={() => openFile(f.path)}>
                <Download className="size-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => remove(f.id, f.path)}
                className="text-rose-400 hover:text-rose-300"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
