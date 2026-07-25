import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useInvitationByToken } from "@/hooks/use-invitations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Mail, CheckCircle2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/invite/$token")({
  head: () => ({
    meta: [{ title: "Join workspace — JiTe²" }, { name: "robots", content: "noindex" }],
  }),
  component: AcceptInvitePage,
});

function AcceptInvitePage() {
  const { token } = Route.useParams();
  const { data: invite, isLoading } = useInvitationByToken(token);
  const navigate = useNavigate();
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSession(data.user ? { email: data.user.email ?? "" } : null);
    });
  }, []);

  async function accept() {
    if (!invite) return;
    setAccepting(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData.user!;
      if (user.email?.toLowerCase() !== invite.email.toLowerCase()) {
        throw new Error(`This invite is for ${invite.email}. Sign in with that email.`);
      }
      const { error: memErr } = await supabase.from("workspace_members").insert({
        workspace_id: invite.workspace_id,
        user_id: user.id,
        role: invite.role,
      });
      // Ignore duplicate membership (user already joined via another path)
      if (memErr && !memErr.code?.startsWith("23") && !memErr.message?.includes("duplicate")) {
        throw memErr;
      }
      await supabase
        .from("invitations")
        .update({
          status: "accepted",
          accepted_at: new Date().toISOString(),
          accepted_by: user.id,
        })
        .eq("id", invite.id);
      toast.success(`Joined ${invite.workspaces?.name}`);
      navigate({ to: "/w/$slug", params: { slug: invite.workspaces!.slug } });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to accept");
    } finally {
      setAccepting(false);
    }
  }

  const expired = invite && new Date(invite.expires_at) < new Date();
  const revoked = invite && (invite.status === "revoked" || invite.status === "declined");
  const alreadyAccepted = invite && invite.status === "accepted";

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] bg-zinc-500/[0.05] blur-[140px] rounded-full pointer-events-none" />
      <div className="w-full max-w-md relative rounded-2xl border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md p-8 shadow-2xl">
        <div className="flex items-center gap-2 justify-center mb-6 text-zinc-100 font-semibold">
          <span className="size-6 rounded bg-gradient-to-br from-zinc-100 to-zinc-400 grid place-items-center text-black text-xs">
            J²
          </span>{" "}
          JiTe²
        </div>

        {isLoading || session === undefined ? (
          <div className="text-center text-zinc-500 py-8">
            <Loader2 className="size-5 animate-spin inline" />
          </div>
        ) : !invite ? (
          <div className="text-center space-y-3">
            <AlertCircle className="size-8 text-rose-400 mx-auto" />
            <div className="text-lg font-semibold">Invite not found</div>
            <p className="text-sm text-zinc-500">This link is invalid or has been revoked.</p>
            <Link to="/" className="inline-block text-sm text-zinc-300 hover:text-zinc-100">
              Go home
            </Link>
          </div>
        ) : expired || revoked ? (
          <div className="text-center space-y-3">
            <AlertCircle className="size-8 text-amber-400 mx-auto" />
            <div className="text-lg font-semibold">This invite is no longer valid</div>
            <p className="text-sm text-zinc-500">Ask a workspace admin for a new one.</p>
          </div>
        ) : alreadyAccepted ? (
          <div className="text-center space-y-3">
            <CheckCircle2 className="size-8 text-emerald-400 mx-auto" />
            <div className="text-lg font-semibold">Already joined</div>
            <Link
              to="/w/$slug"
              params={{ slug: invite.workspaces!.slug }}
              className="inline-block text-sm text-zinc-300 hover:text-zinc-100 underline"
            >
              Open {invite.workspaces?.name}
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-center">
              <Mail className="size-8 text-zinc-400 mx-auto mb-3" />
              <h1 className="text-xl font-semibold">You're invited</h1>
              <p className="text-sm text-zinc-500 mt-1">
                Join <span className="text-zinc-200 font-medium">{invite.workspaces?.name}</span> on
                JiTe² as <span className="capitalize">{invite.role}</span>.
              </p>
              <div className="mt-2 text-xs text-zinc-500">Invited: {invite.email}</div>
            </div>
            {session === null ? (
              <div className="space-y-2">
                <Link
                  to="/auth"
                  search={{ mode: "signup" }}
                  className="block w-full text-center bg-zinc-100 text-black rounded-md py-2.5 text-sm font-medium hover:bg-white"
                >
                  Create account to accept
                </Link>
                <Link
                  to="/auth"
                  search={{ mode: "signin" }}
                  className="block w-full text-center border border-zinc-800 text-zinc-200 rounded-md py-2.5 text-sm font-medium hover:bg-zinc-900"
                >
                  I already have an account
                </Link>
                <p className="text-[11px] text-zinc-600 text-center">
                  Use the email address <span className="text-zinc-400">{invite.email}</span> when
                  signing up. Come back to this link to finish joining.
                </p>
              </div>
            ) : session.email.toLowerCase() !== invite.email.toLowerCase() ? (
              <div className="space-y-3">
                <div className="text-xs text-amber-400 bg-amber-950/30 border border-amber-900/40 rounded-md p-3">
                  You're signed in as <b>{session.email}</b>, but this invite is for{" "}
                  <b>{invite.email}</b>. Sign out and sign back in with the invited email.
                </div>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={async () => {
                    await supabase.auth.signOut();
                    navigate({ to: "/auth", search: { mode: "signin" } });
                  }}
                >
                  Sign out
                </Button>
              </div>
            ) : (
              <Button
                onClick={accept}
                disabled={accepting}
                className="w-full bg-zinc-100 text-black hover:bg-white"
              >
                {accepting && <Loader2 className="size-4 animate-spin mr-2" />}
                Accept & join
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
