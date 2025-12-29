-- Create portfolio games table
CREATE TABLE IF NOT EXISTS public.m_portfolio_games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.m_users(id) ON DELETE CASCADE,
    game_name VARCHAR(255) NOT NULL,
    game_link VARCHAR(500) NOT NULL,
    game_website VARCHAR(500),
    game_thumbnail VARCHAR(500),
    display_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_games_user_id ON public.m_portfolio_games(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_games_display_order ON public.m_portfolio_games(display_order);

-- Add comments
COMMENT ON TABLE public.m_portfolio_games IS 'Portfolio games showcase for users';
COMMENT ON COLUMN public.m_portfolio_games.id IS 'Unique identifier for the game';
COMMENT ON COLUMN public.m_portfolio_games.user_id IS 'User who owns this game entry';
COMMENT ON COLUMN public.m_portfolio_games.game_name IS 'Name of the game';
COMMENT ON COLUMN public.m_portfolio_games.game_link IS 'Link to play/download the game';
COMMENT ON COLUMN public.m_portfolio_games.game_website IS 'Optional website for the game';
COMMENT ON COLUMN public.m_portfolio_games.game_thumbnail IS 'Thumbnail image URL stored in bucket';
COMMENT ON COLUMN public.m_portfolio_games.display_order IS 'Order for display in card stack';
COMMENT ON COLUMN public.m_portfolio_games.created_at IS 'Timestamp when game was added';
COMMENT ON COLUMN public.m_portfolio_games.updated_at IS 'Timestamp when game was last updated';
