-- Existing letters retain instant reveal; new letters use sender settings.
ALTER TABLE public.letters
 ADD COLUMN IF NOT EXISTS reading_effect text NOT NULL DEFAULT 'instant',
 ADD COLUMN IF NOT EXISTS reading_speed text NOT NULL DEFAULT 'normal',
 ADD COLUMN IF NOT EXISTS reading_skip boolean NOT NULL DEFAULT true,
 ADD COLUMN IF NOT EXISTS reading_sound boolean NOT NULL DEFAULT false,
 ADD COLUMN IF NOT EXISTS reading_signature boolean NOT NULL DEFAULT true,
 ADD COLUMN IF NOT EXISTS reading_gate boolean NOT NULL DEFAULT true,
 ADD COLUMN IF NOT EXISTS reading_scroll boolean NOT NULL DEFAULT true;
GRANT SELECT, INSERT ON public.letters TO service_role;
