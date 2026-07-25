import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useWorkspaceInvitations(workspaceId?: string) {
  return useQuery({
    queryKey: ["invitations", workspaceId],
    queryFn: async () => {
      const { data } = await supabase
        .from("invitations")
        .select("*")
        .eq("workspace_id", workspaceId!)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
    enabled: !!workspaceId,
  });
}

export function useInvitationByToken(token?: string) {
  return useQuery({
    queryKey: ["invitation", token],
    queryFn: async () => {
      const { data } = await supabase
        .from("invitations")
        .select("*, workspaces(id, name, slug, avatar_url)")
        .eq("token", token!)
        .maybeSingle();
      return data;
    },
    enabled: !!token,
  });
}
