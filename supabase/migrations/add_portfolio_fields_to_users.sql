-- Add portfolio fields to m_users table

ALTER TABLE public.m_users
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS location VARCHAR(255),
ADD COLUMN IF NOT EXISTS website VARCHAR(500),
ADD COLUMN IF NOT EXISTS github VARCHAR(500),
ADD COLUMN IF NOT EXISTS linkedin VARCHAR(500),
ADD COLUMN IF NOT EXISTS twitter VARCHAR(500);

-- Add comments
COMMENT ON COLUMN public.m_users.bio IS 'User bio/about me text';
COMMENT ON COLUMN public.m_users.location IS 'User location (city, country)';
COMMENT ON COLUMN public.m_users.website IS 'User personal website URL';
COMMENT ON COLUMN public.m_users.github IS 'User GitHub profile URL';
COMMENT ON COLUMN public.m_users.linkedin IS 'User LinkedIn profile URL';
COMMENT ON COLUMN public.m_users.twitter IS 'User Twitter profile URL';
