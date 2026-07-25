import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/app")({
  beforeLoad: async () => {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) throw redirect({ to: "/auth", search: { mode: "signin" } });
    const { data: memberships } = await supabase
      .from("workspace_members")
      .select("workspace_id, workspaces(slug)")
      .eq("user_id", user.id)
      .order("joined_at", { ascending: true })
      .limit(1);
    const slug = memberships?.[0]?.workspaces?.slug;
    if (slug) throw redirect({ to: "/w/$slug", params: { slug } });
    throw redirect({ to: "/onboarding" });
  },
  component: () => null,
});
