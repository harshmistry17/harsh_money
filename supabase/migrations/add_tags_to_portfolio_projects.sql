-- Add tags column to m_portfolio_projects table
-- Tags are for project categories like "Video Game", "PC", "Android", "Web", etc.

ALTER TABLE public.m_portfolio_projects
ADD COLUMN IF NOT EXISTS tags TEXT;

-- Comment for clarity
COMMENT ON COLUMN public.m_portfolio_projects.tags IS 'Comma-separated project category tags (e.g., Video Game, PC, Android, Web)';
