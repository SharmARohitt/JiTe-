import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — JiTe²" },
      { name: "description", content: "Choose a new password for your JiTe² account." },
      { property: "og:title", content: "Reset password — JiTe²" },
      { property: "og:description", content: "Choose a new password for your JiTe² account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Password updated");
      navigate({ to: "/app" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="flex items-center gap-2 justify-center mb-8 text-zinc-100 font-semibold text-lg"
        >
          <span className="size-6 rounded bg-gradient-to-br from-zinc-100 to-zinc-400 grid place-items-center text-black text-xs">
            J²
          </span>
          JiTe²
        </Link>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md p-8">
          <h1 className="text-2xl font-semibold text-zinc-100">Set new password</h1>
          <p className="text-sm text-zinc-500 mt-1">Choose a strong password you'll remember.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-zinc-300">
                New password
              </Label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-zinc-900/60 border-zinc-800"
              />
            </div>
            <Button disabled={loading} className="w-full bg-zinc-100 text-black hover:bg-white">
              {loading && <Loader2 className="size-4 animate-spin mr-2" />}
              Update password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
