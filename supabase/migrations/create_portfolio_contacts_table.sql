-- Create portfolio contacts table

CREATE TABLE IF NOT EXISTS public.m_portfolio_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.m_users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    company VARCHAR(255),
    position VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_portfolio_contacts_user_id ON public.m_portfolio_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_contacts_email ON public.m_portfolio_contacts(email);

-- Add comments
COMMENT ON TABLE public.m_portfolio_contacts IS 'Professional contacts/network for users';
COMMENT ON COLUMN public.m_portfolio_contacts.id IS 'Unique identifier for the contact';
COMMENT ON COLUMN public.m_portfolio_contacts.user_id IS 'User who owns this contact';
COMMENT ON COLUMN public.m_portfolio_contacts.name IS 'Contact name';
COMMENT ON COLUMN public.m_portfolio_contacts.email IS 'Contact email address';
COMMENT ON COLUMN public.m_portfolio_contacts.phone IS 'Contact phone number';
COMMENT ON COLUMN public.m_portfolio_contacts.company IS 'Contact company name';
COMMENT ON COLUMN public.m_portfolio_contacts.position IS 'Contact job position/title';
COMMENT ON COLUMN public.m_portfolio_contacts.notes IS 'Additional notes about the contact';
COMMENT ON COLUMN public.m_portfolio_contacts.created_at IS 'Timestamp when the contact was created';
COMMENT ON COLUMN public.m_portfolio_contacts.updated_at IS 'Timestamp when the contact was last updated';
