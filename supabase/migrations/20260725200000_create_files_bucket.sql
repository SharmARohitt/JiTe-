-- Create the 'files' storage bucket if it doesn't already exist.
-- This is idempotent: calling insert on storage.buckets with ON CONFLICT DO NOTHING
-- means re-running this migration never fails.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'files',
  'files',
  false,
  52428800, -- 50 MB per file
  NULL      -- all mime types allowed
)
ON CONFLICT (id) DO NOTHING;
