-- Update portfolio projects to use media JSON instead of image_url

-- Drop the image_url column
ALTER TABLE public.m_portfolio_projects
DROP COLUMN IF EXISTS image_url;

-- Add media JSONB column
ALTER TABLE public.m_portfolio_projects
ADD COLUMN IF NOT EXISTS media JSONB DEFAULT '[]'::jsonb;

-- Add comment
COMMENT ON COLUMN public.m_portfolio_projects.media IS 'Media files for the project in JSON format: [{"title": "Screenshot 1", "url": "https://..."}]';
