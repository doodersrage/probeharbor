-- 0012: short clips from camera boards (design: IMPLEMENTATION_LOG.md, "Camera
-- board, step 4").
--
-- camera_devices.clips: the board's firmware can record them (it says so when
-- it checks in). request_kind: what the waiting request is for.
-- clip_used_count: clips used today (same day as used_on), counted apart from
-- pictures.
-- camera_stills.kind: picture or clip. A clip's file is <id>.avi, and
-- frame_count and duration_ms are set for clips only.
--
-- Additive only: new columns with defaults, so the code before this keeps
-- working. Apply before deploying the code that uses them.
--
-- Undo (first delete the clips: rows with kind 'clip' and their .avi files):
--   ALTER TABLE public.camera_stills DROP COLUMN kind, DROP COLUMN frame_count,
--     DROP COLUMN duration_ms;
--   ALTER TABLE public.camera_devices DROP COLUMN clips,
--     DROP COLUMN request_kind, DROP COLUMN clip_used_count;

ALTER TABLE public.camera_devices
    ADD COLUMN clips boolean DEFAULT false NOT NULL,
    ADD COLUMN request_kind text DEFAULT 'still' NOT NULL,
    ADD COLUMN clip_used_count integer DEFAULT 0 NOT NULL,
    ADD CONSTRAINT camera_devices_request_kind CHECK (request_kind IN ('still', 'clip')),
    ADD CONSTRAINT camera_devices_clip_used_count CHECK (clip_used_count >= 0);

ALTER TABLE public.camera_stills
    ADD COLUMN kind text DEFAULT 'still' NOT NULL,
    ADD COLUMN frame_count integer,
    ADD COLUMN duration_ms integer,
    ADD CONSTRAINT camera_stills_kind CHECK (
        (kind = 'still' AND frame_count IS NULL AND duration_ms IS NULL)
        OR (kind = 'clip' AND frame_count IS NOT NULL AND duration_ms IS NOT NULL
            AND frame_count > 1 AND duration_ms > 0)
    );
