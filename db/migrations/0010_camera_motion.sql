-- 0010: camera pictures on movement (design: IMPLEMENTATION_LOG.md, "Camera
-- board, step 3").
--
-- camera_devices.motion_pictures: the household turned it on for this camera.
-- Off for every camera until someone does.
-- motion_used_count: how many of used_count (same day, used_on) were taken on
-- movement; last_motion_at: when the last of those was accepted.
-- camera_stills.source: whether a person asked for it or something moved.
--
-- Additive only: new columns with defaults, so the code before this keeps
-- working. Apply before deploying the code that uses them.
--
-- Undo:
--   ALTER TABLE public.camera_stills DROP COLUMN source;
--   ALTER TABLE public.camera_devices DROP COLUMN motion_pictures,
--     DROP COLUMN motion_used_count, DROP COLUMN last_motion_at;

ALTER TABLE public.camera_devices
    ADD COLUMN motion_pictures boolean DEFAULT false NOT NULL,
    ADD COLUMN motion_used_count integer DEFAULT 0 NOT NULL,
    ADD COLUMN last_motion_at timestamp with time zone,
    ADD CONSTRAINT camera_devices_motion_used_count CHECK (motion_used_count >= 0);

ALTER TABLE public.camera_stills
    ADD COLUMN source text DEFAULT 'request' NOT NULL,
    ADD CONSTRAINT camera_stills_source CHECK (source IN ('request', 'motion'));
