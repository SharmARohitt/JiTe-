import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Mail, Copy, Check } from "lucide-react";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

type Role = Database["public"]["Enums"]["workspace_role"];

export function InviteMemberDialog({
  workspaceId,
  workspaceName,
  trigger,
}: {
  workspaceId: string;
  workspaceName: string;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const qc = useQueryClient();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = z.string().email().max(255).safeParse(email.trim());
    if (!parsed.success) return toast.error("Enter a valid email");
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const { data, error } = await supabase
        .from("invitations")
        .insert({
          workspace_id: workspaceId,
          email: parsed.data.toLowerCase(),
          role,
          invited_by: sessionData.session?.user.id ?? "",
        })
        .select("token")
        .single();
      if (error) throw error;
      const url = `${window.location.origin}/invite/${data.token}`;
      setLink(url);
      qc.invalidateQueries({ queryKey: ["invitations", workspaceId] });
      toast.success("Invitation created");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to invite");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function reset() {
    setEmail("");
    setRole("member");
    setLink(null);
    setCopied(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" className="bg-zinc-100 text-black hover:bg-white">
            <Mail className="size-4 mr-1" /> Invite
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
        <DialogHeader>
          <DialogTitle>Invite to {workspaceName}</DialogTitle>
        </DialogHeader>
        {link ? (
          <div className="space-y-4">
            <div className="text-sm text-zinc-400">
              Send this link to your teammate — it's tied to the email you entered.
            </div>
            <div className="flex gap-2">
              <Input value={link} readOnly className="bg-zinc-900 border-zinc-800 text-xs" />
              <Button onClick={copy} variant="secondary">
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              </Button>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => reset()}>
                Invite another
              </Button>
              <Button
                onClick={() => setOpen(false)}
                className="bg-zinc-100 text-black hover:bg-white"
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="invite-email">Email address</Label>
              <Input
                id="invite-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teammate@company.com"
                className="bg-zinc-900 border-zinc-800"
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger className="bg-zinc-900 border-zinc-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-950 border-zinc-800 text-zinc-100">
                  <SelectItem value="member">Member — collaborate on rooms & tasks</SelectItem>
                  <SelectItem value="admin">Admin — invite & manage rooms</SelectItem>
                  <SelectItem value="owner">Owner — full workspace control</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={loading}
                className="bg-zinc-100 text-black hover:bg-white"
              >
                {loading && <Loader2 className="size-4 animate-spin mr-2" />}
                Create invitation
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
