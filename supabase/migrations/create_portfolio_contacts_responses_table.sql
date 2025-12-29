-- Drop the old portfolio contacts table since it's being repurposed
DROP TABLE IF EXISTS public.m_portfolio_contacts CASCADE;

-- Create portfolio contact responses table
CREATE TABLE IF NOT EXISTS public.m_portfolio_contacts_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.m_users(id) ON DELETE CASCADE,
    sender_name VARCHAR(255) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    sender_message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    reply_message TEXT,
    replied_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_contacts_responses_user_id ON public.m_portfolio_contacts_responses(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_contacts_responses_is_read ON public.m_portfolio_contacts_responses(is_read);
CREATE INDEX IF NOT EXISTS idx_portfolio_contacts_responses_created_at ON public.m_portfolio_contacts_responses(created_at DESC);

-- Add comments
COMMENT ON TABLE public.m_portfolio_contacts_responses IS 'Contact form responses received from portfolio website';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.id IS 'Unique identifier for the response';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.user_id IS 'Portfolio owner who received this message';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.sender_name IS 'Name of person who sent the message';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.sender_email IS 'Email of person who sent the message';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.sender_message IS 'Message content from sender';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.is_read IS 'Whether the message has been read';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.reply_message IS 'Admin reply to the message';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.replied_at IS 'Timestamp when admin replied';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.created_at IS 'Timestamp when message was received';
COMMENT ON COLUMN public.m_portfolio_contacts_responses.updated_at IS 'Timestamp when message was last updated';
