import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — JiTe²" },
      { name: "description", content: "Access your JiTe² workspace." },
      { property: "og:title", content: "Sign in — JiTe²" },
      { property: "og:description", content: "Access your JiTe² workspace." },
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>) => ({
    mode: s.mode === "signup" ? "signup" : "signin",
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(128),
  fullName: z.string().max(120).optional(),
});

function AuthPage() {
  const { mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(
    initialMode as "signin" | "signup" | "forgot",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/app" });
    });
  }, [navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "forgot") {
        const parsed = z.string().email().safeParse(email);
        if (!parsed.success) return toast.error("Enter a valid email");
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Password reset email sent");
        setMode("signin");
        return;
      }
      const parsed = schema.safeParse({ email, password, fullName });
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
        return;
      }
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/app`,
            data: { full_name: fullName || email.split("@")[0] },
          },
        });
        if (error) throw error;
        toast.success("Account created. Welcome to JiTe².");
        navigate({ to: "/app" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/app" });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin + "/app",
      });
      if (result.error) throw result.error;
      if (!result.redirected) navigate({ to: "/app" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Google sign-in failed";
      toast.error(msg);
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] bg-zinc-500/[0.05] blur-[140px] rounded-full pointer-events-none" />
      <div className="w-full max-w-md relative">
        <Link
          to="/"
          className="flex items-center gap-2 justify-center mb-8 text-zinc-100 font-semibold text-lg"
        >
          <span className="size-6 rounded bg-gradient-to-br from-zinc-100 to-zinc-400 grid place-items-center text-black text-xs">
            J²
          </span>
          JiTe²
        </Link>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md p-8 shadow-2xl">
          <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">
            {mode === "signup"
              ? "Create your account"
              : mode === "forgot"
                ? "Reset password"
                : "Welcome back"}
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            {mode === "signup"
              ? "Start with a workspace in under a minute."
              : mode === "forgot"
                ? "We'll send you a reset link."
                : "Sign in to your workspace."}
          </p>

          {mode !== "forgot" && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                className="w-full mt-6 flex items-center justify-center gap-2 rounded-md border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800/60 text-zinc-100 py-2.5 text-sm font-medium transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4-5.5 4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.9 3.5 14.7 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.5-4.8 9.5-9.3 0-.6-.1-1.1-.2-2H12z"
                  />
                </svg>
                Continue with Google
              </button>
              <div className="my-6 flex items-center gap-3 text-xs text-zinc-600">
                <div className="h-px flex-1 bg-zinc-800" /> OR{" "}
                <div className="h-px flex-1 bg-zinc-800" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-zinc-300">
                  Full name
                </Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="bg-zinc-900/60 border-zinc-800"
                />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-zinc-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="bg-zinc-900/60 border-zinc-800"
              />
            </div>
            {mode !== "forgot" && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-zinc-300">
                    Password
                  </Label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      className="text-xs text-zinc-500 hover:text-zinc-300"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-zinc-900/60 border-zinc-800"
                />
              </div>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-100 text-black hover:bg-white"
            >
              {loading && <Loader2 className="size-4 animate-spin mr-2" />}
              {mode === "signup"
                ? "Create account"
                : mode === "forgot"
                  ? "Send reset link"
                  : "Sign in"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-zinc-500">
            {mode === "signup" ? (
              <>
                Already have an account?{" "}
                <button onClick={() => setMode("signin")} className="text-zinc-200 hover:underline">
                  Sign in
                </button>
              </>
            ) : mode === "forgot" ? (
              <button onClick={() => setMode("signin")} className="text-zinc-200 hover:underline">
                Back to sign in
              </button>
            ) : (
              <>
                New to JiTe²?{" "}
                <button onClick={() => setMode("signup")} className="text-zinc-200 hover:underline">
                  Create an account
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
