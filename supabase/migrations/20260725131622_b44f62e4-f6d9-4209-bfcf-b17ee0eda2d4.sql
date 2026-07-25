ALTER TABLE public.messages ADD COLUMN is_pinned boolean NOT NULL DEFAULT false;
CREATE INDEX messages_room_pinned_idx ON public.messages (room_id) WHERE is_pinned = true;