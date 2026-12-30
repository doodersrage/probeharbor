-- 0009: camera stills (design: IMPLEMENTATION_LOG.md, "Camera board, step 2").
--
-- camera_devices: one row per camera board, made when it first asks
-- GET /api/camera/access. Holds the one picture request it may have waiting
-- and how many pictures it has used today (UTC).
-- camera_stills: one row per stored picture. The file is in the private
-- HISTORY_ARCHIVE bucket at camera-stills/<household_id>/<id>.jpg.
-- Deleting a device keeps its rows with device_id NULL: they stop being
-- shown at once and the hourly job deletes file and row.
--
-- Additive only: two new tables, nothing existing changes. Apply before
-- deploying the code that uses them.
--
-- Undo (first delete camera-stills/ from the bucket):
--   DROP TABLE public.camera_stills;
--   DROP TABLE public.camera_devices;

CREATE TABLE public.camera_devices (
    device_id uuid NOT NULL PRIMARY KEY REFERENCES public.devices(id) ON DELETE CASCADE,
    household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    last_check_at timestamp with time zone DEFAULT now() NOT NULL,
    request_id uuid,
    requested_at timestamp with time zone,
    requested_by uuid REFERENCES public.auth_users(id) ON DELETE SET NULL,
    used_on date,
    used_count integer DEFAULT 0 NOT NULL,
    CONSTRAINT camera_devices_request CHECK ((request_id IS NULL) = (requested_at IS NULL)),
    CONSTRAINT camera_devices_used_count CHECK (used_count >= 0)
);
CREATE INDEX camera_devices_household_id ON public.camera_devices (household_id);

CREATE TABLE public.camera_stills (
    id uuid NOT NULL PRIMARY KEY,
    household_id uuid NOT NULL REFERENCES public.households(id) ON DELETE CASCADE,
    device_id uuid REFERENCES public.devices(id) ON DELETE SET NULL,
    taken_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    byte_size integer NOT NULL,
    width integer NOT NULL,
    height integer NOT NULL,
    CONSTRAINT camera_stills_size CHECK (byte_size > 0 AND width > 0 AND height > 0)
);
CREATE INDEX camera_stills_device ON public.camera_stills (device_id, taken_at DESC);
CREATE INDEX camera_stills_household_id ON public.camera_stills (household_id);
CREATE INDEX camera_stills_created_at ON public.camera_stills (created_at);

-- As every table: RLS on with no policies; the app connects as the owner
-- and checks household access in code.
ALTER TABLE public.camera_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.camera_stills ENABLE ROW LEVEL SECURITY;
