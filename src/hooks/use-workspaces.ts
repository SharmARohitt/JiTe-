import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "./use-current-user";

export function useMyWorkspaces() {
  const { data: user } = useCurrentUser();
  return useQuery({
    queryKey: ["my-workspaces", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("workspace_members")
        .select("role, workspaces(id, name, slug, avatar_url, workspace_type)")
        .eq("user_id", user!.id)
        .order("joined_at", { ascending: true });
      return (data ?? []).map((m) => ({ role: m.role, ...m.workspaces! })).filter((w) => w.id);
    },
    enabled: !!user,
  });
}

export function useMyRole(workspaceId?: string) {
  const { data: user } = useCurrentUser();
  return useQuery({
    queryKey: ["my-role", workspaceId, user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("workspace_members")
        .select("role")
        .eq("workspace_id", workspaceId!)
        .eq("user_id", user!.id)
        .maybeSingle();
      return data?.role ?? null;
    },
    enabled: !!user && !!workspaceId,
  });
}
