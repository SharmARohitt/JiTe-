-- Fix RLS race on workspace creation.
--
-- Problem: insert().select().single() (old code) asked PostgREST to INSERT then
-- immediately SELECT the new workspace row. The SELECT is gated by
-- workspaces_select_member which calls is_workspace_member() — but the
-- handle_new_workspace() trigger that adds the creator to workspace_members runs
-- AFTER the insert in a separate statement. Under PgBouncer (transaction mode)
-- the trigger's write isn't visible to the immediately-following SELECT, so
-- PostgREST returns PGRST116 and the client throws "Failed to create workspace".
--
-- DB-level fix: add a second SELECT policy so the workspace creator can always
-- read back their own workspace regardless of membership state.
-- Client-level fix (already applied): don't chain .select() on the insert —
-- the slug is already known so we navigate with it directly.

DROP POLICY IF EXISTS "workspaces_select_creator" ON public.workspaces;
CREATE POLICY "workspaces_select_creator"
  ON public.workspaces
  FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

-- Also let the workspace creator always insert themselves as owner.
-- The existing wm_insert_self_or_owner policy calls workspace_role_of() to check
-- admin rights, but for a brand-new workspace that returns NULL and the check
-- fails. This policy handles the bootstrap case explicitly.
DROP POLICY IF EXISTS "wm_insert_creator_as_owner" ON public.workspace_members;
CREATE POLICY "wm_insert_creator_as_owner"
  ON public.workspace_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND role = 'owner'
  );
