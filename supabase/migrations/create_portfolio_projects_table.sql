-- Create portfolio projects table

CREATE TABLE IF NOT EXISTS public.m_portfolio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.m_users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    technologies TEXT NOT NULL,
    live_url VARCHAR(500),
    github_url VARCHAR(500),
    image_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'archived')),
    start_date DATE,
    end_date DATE,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_user_id ON public.m_portfolio_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_status ON public.m_portfolio_projects(status);
CREATE INDEX IF NOT EXISTS idx_portfolio_projects_featured ON public.m_portfolio_projects(featured);

-- Add comments
COMMENT ON TABLE public.m_portfolio_projects IS 'Portfolio projects for users';
COMMENT ON COLUMN public.m_portfolio_projects.id IS 'Unique identifier for the project';
COMMENT ON COLUMN public.m_portfolio_projects.user_id IS 'User who owns this project';
COMMENT ON COLUMN public.m_portfolio_projects.title IS 'Project title/name';
COMMENT ON COLUMN public.m_portfolio_projects.description IS 'Project description';
COMMENT ON COLUMN public.m_portfolio_projects.technologies IS 'Technologies used in the project';
COMMENT ON COLUMN public.m_portfolio_projects.live_url IS 'Live demo URL';
COMMENT ON COLUMN public.m_portfolio_projects.github_url IS 'GitHub repository URL';
COMMENT ON COLUMN public.m_portfolio_projects.image_url IS 'Project thumbnail/preview image URL';
COMMENT ON COLUMN public.m_portfolio_projects.status IS 'Project status (in_progress, completed, archived)';
COMMENT ON COLUMN public.m_portfolio_projects.start_date IS 'Project start date';
COMMENT ON COLUMN public.m_portfolio_projects.end_date IS 'Project end date';
COMMENT ON COLUMN public.m_portfolio_projects.featured IS 'Whether the project is featured';
COMMENT ON COLUMN public.m_portfolio_projects.created_at IS 'Timestamp when the project was created';
COMMENT ON COLUMN public.m_portfolio_projects.updated_at IS 'Timestamp when the project was last updated';
