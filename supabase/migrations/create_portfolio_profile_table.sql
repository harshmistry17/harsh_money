-- Drop old portfolio fields from m_users if they exist
ALTER TABLE public.m_users
DROP COLUMN IF EXISTS bio,
DROP COLUMN IF EXISTS location,
DROP COLUMN IF EXISTS website,
DROP COLUMN IF EXISTS github,
DROP COLUMN IF EXISTS linkedin,
DROP COLUMN IF EXISTS twitter;

-- Create portfolio profile table
CREATE TABLE IF NOT EXISTS public.m_portfolio_profile (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.m_users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(255),
    bio TEXT,
    profile_picture VARCHAR(500),
    contact VARCHAR(50),
    email VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    social_links JSONB DEFAULT '[]'::jsonb,
    experience JSONB DEFAULT '[]'::jsonb,
    skill_tags TEXT,
    resume_link VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_profile_user_id ON public.m_portfolio_profile(user_id);

-- Add comments
COMMENT ON TABLE public.m_portfolio_profile IS 'Portfolio profile data for users';
COMMENT ON COLUMN public.m_portfolio_profile.id IS 'Unique identifier for the profile';
COMMENT ON COLUMN public.m_portfolio_profile.user_id IS 'User who owns this profile (unique, one profile per user)';
COMMENT ON COLUMN public.m_portfolio_profile.name IS 'Display name for portfolio';
COMMENT ON COLUMN public.m_portfolio_profile.role IS 'Professional role/title (e.g., Game Developer)';
COMMENT ON COLUMN public.m_portfolio_profile.bio IS 'Biography/about me text';
COMMENT ON COLUMN public.m_portfolio_profile.profile_picture IS 'Profile picture URL';
COMMENT ON COLUMN public.m_portfolio_profile.contact IS 'Contact phone number';
COMMENT ON COLUMN public.m_portfolio_profile.email IS 'Contact email address';
COMMENT ON COLUMN public.m_portfolio_profile.location IS 'Location (city, country)';
COMMENT ON COLUMN public.m_portfolio_profile.social_links IS 'Social media links in JSON format: [{"title": "GitHub", "url": "https://..."}]';
COMMENT ON COLUMN public.m_portfolio_profile.experience IS 'Work experience in JSON format: [{"company": "...", "start_month": 1, "start_year": 2020, "end_month": 12, "end_year": 2022, "role": "...", "description": "..."}]';
COMMENT ON COLUMN public.m_portfolio_profile.skill_tags IS 'Comma-separated skill tags';
COMMENT ON COLUMN public.m_portfolio_profile.resume_link IS 'Link to resume/CV';
COMMENT ON COLUMN public.m_portfolio_profile.created_at IS 'Timestamp when profile was created';
COMMENT ON COLUMN public.m_portfolio_profile.updated_at IS 'Timestamp when profile was last updated';
