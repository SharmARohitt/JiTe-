import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useWorkspace(slug: string) {
  return useQuery({
    queryKey: ["workspace", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      // Throw so React Query retries — the workspace row may not be visible yet
      // immediately after creation while the membership trigger commits
      if (!data) throw new Error("workspace_not_found");
      return data;
    },
    enabled: !!slug,
    retry: (failureCount, error) => {
      // Keep retrying "not found" up to 5 times (covers RLS race after creation)
      // but don't retry genuine errors
      if (error instanceof Error && error.message === "workspace_not_found") {
        return failureCount < 5;
      }
      return false;
    },
    retryDelay: (attempt) => Math.min(600 * (attempt + 1), 3000),
  });
}

export function useWorkspaceRooms(workspaceId?: string) {
  return useQuery({
    queryKey: ["rooms", workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!workspaceId,
  });
}

export function useWorkspaceMembers(workspaceId?: string) {
  return useQuery({
    queryKey: ["members", workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workspace_members")
        .select("user_id, role, joined_at, profiles(id, full_name, email, avatar_url)")
        .eq("workspace_id", workspaceId!);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!workspaceId,
  });
}
