-- INVITATIONS
CREATE TYPE public.invitation_status AS ENUM ('pending','accepted','declined','expired','revoked');

CREATE TABLE public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  email text NOT NULL,
  role public.workspace_role NOT NULL DEFAULT 'member',
  token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  status public.invitation_status NOT NULL DEFAULT 'pending',
  invited_by uuid NOT NULL,
  message text,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  accepted_at timestamptz,
  accepted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.invitations(workspace_id);
CREATE INDEX ON public.invitations(email);
CREATE INDEX ON public.invitations(token);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invitations TO authenticated;
GRANT SELECT, UPDATE ON public.invitations TO anon;
GRANT ALL ON public.invitations TO service_role;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members can view workspace invites" ON public.invitations
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id, auth.uid()));

CREATE POLICY "anyone can view by token" ON public.invitations
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "owners/admins create invites" ON public.invitations
  FOR INSERT TO authenticated
  WITH CHECK (
    invited_by = auth.uid()
    AND public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin')
  );

CREATE POLICY "owners/admins revoke invites" ON public.invitations
  FOR UPDATE TO authenticated
  USING (public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin'))
  WITH CHECK (public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin'));

CREATE POLICY "invitee can accept" ON public.invitations
  FOR UPDATE TO authenticated
  USING (lower(email) = lower(coalesce((auth.jwt() ->> 'email'), '')))
  WITH CHECK (lower(email) = lower(coalesce((auth.jwt() ->> 'email'), '')));

CREATE POLICY "owners/admins delete invites" ON public.invitations
  FOR DELETE TO authenticated
  USING (public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin'));

CREATE TRIGGER invitations_updated_at BEFORE UPDATE ON public.invitations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- NOTIFICATIONS
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  workspace_id uuid REFERENCES public.workspaces(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  actor_id uuid,
  entity_type text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.notifications(user_id, created_at DESC);

GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users see own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "users update own notifications" ON public.notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "users delete own notifications" ON public.notifications
  FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "members can insert notifications in workspace" ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (workspace_id IS NULL OR public.is_workspace_member(workspace_id, auth.uid()));

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- FILES metadata
CREATE TABLE public.files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE,
  uploader_id uuid NOT NULL,
  bucket text NOT NULL DEFAULT 'files',
  path text NOT NULL,
  name text NOT NULL,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.files(workspace_id);
CREATE INDEX ON public.files(room_id);

GRANT SELECT, INSERT, DELETE ON public.files TO authenticated;
GRANT ALL ON public.files TO service_role;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members view files" ON public.files
  FOR SELECT TO authenticated
  USING (public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "members upload files" ON public.files
  FOR INSERT TO authenticated
  WITH CHECK (uploader_id = auth.uid() AND public.is_workspace_member(workspace_id, auth.uid()));
CREATE POLICY "uploader or admins delete files" ON public.files
  FOR DELETE TO authenticated
  USING (
    uploader_id = auth.uid()
    OR public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin')
  );

-- Storage policies for the 'files' bucket (bucket will be created via tool)
CREATE POLICY "members view files bucket"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'files'
    AND EXISTS (
      SELECT 1 FROM public.files f
      WHERE f.bucket = 'files' AND f.path = storage.objects.name
        AND public.is_workspace_member(f.workspace_id, auth.uid())
    )
  );
CREATE POLICY "authenticated upload to files bucket"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'files' AND owner = auth.uid());
CREATE POLICY "owner or admin delete files bucket"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'files'
    AND (
      owner = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.files f
        WHERE f.bucket = 'files' AND f.path = storage.objects.name
          AND public.workspace_role_of(f.workspace_id, auth.uid()) IN ('owner','admin')
      )
    )
  );

-- Tighten workspace_members: only owners/admins can change roles or remove members
DROP POLICY IF EXISTS "owners manage members" ON public.workspace_members;
CREATE POLICY "owners/admins manage members" ON public.workspace_members
  FOR UPDATE TO authenticated
  USING (public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin'))
  WITH CHECK (public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin'));
CREATE POLICY "owners/admins remove members" ON public.workspace_members
  FOR DELETE TO authenticated
  USING (public.workspace_role_of(workspace_id, auth.uid()) IN ('owner','admin'));

-- Trigger: notify assignee on task assignment
CREATE OR REPLACE FUNCTION public.notify_task_assignment()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.assignee_id IS NOT NULL
     AND NEW.assignee_id <> COALESCE(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
     AND (TG_OP = 'INSERT' OR NEW.assignee_id IS DISTINCT FROM OLD.assignee_id) THEN
    INSERT INTO public.notifications(user_id, workspace_id, type, title, body, link, actor_id, entity_type, entity_id)
    VALUES (
      NEW.assignee_id, NEW.workspace_id, 'task.assigned',
      'You were assigned a task', NEW.title,
      '/w/' || (SELECT slug FROM public.workspaces WHERE id = NEW.workspace_id) || '/rooms/' || NEW.room_id,
      auth.uid(), 'task', NEW.id
    );
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER tasks_notify_assignee
  AFTER INSERT OR UPDATE OF assignee_id ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.notify_task_assignment();

-- Trigger: notify task owner on new comment
CREATE OR REPLACE FUNCTION public.notify_task_comment()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t RECORD; slug text;
BEGIN
  SELECT * INTO t FROM public.tasks WHERE id = NEW.task_id;
  IF t.assignee_id IS NOT NULL AND t.assignee_id <> NEW.user_id THEN
    SELECT w.slug INTO slug FROM public.workspaces w WHERE w.id = t.workspace_id;
    INSERT INTO public.notifications(user_id, workspace_id, type, title, body, link, actor_id, entity_type, entity_id)
    VALUES (t.assignee_id, t.workspace_id, 'task.commented', 'New comment on your task', left(NEW.content, 140),
      '/w/' || slug || '/rooms/' || t.room_id, NEW.user_id, 'task', t.id);
  END IF;
  IF t.created_by <> NEW.user_id AND t.created_by <> t.assignee_id THEN
    SELECT w.slug INTO slug FROM public.workspaces w WHERE w.id = t.workspace_id;
    INSERT INTO public.notifications(user_id, workspace_id, type, title, body, link, actor_id, entity_type, entity_id)
    VALUES (t.created_by, t.workspace_id, 'task.commented', 'New comment on task you created', left(NEW.content, 140),
      '/w/' || slug || '/rooms/' || t.room_id, NEW.user_id, 'task', t.id);
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER task_comments_notify
  AFTER INSERT ON public.task_comments
  FOR EACH ROW EXECUTE FUNCTION public.notify_task_comment();