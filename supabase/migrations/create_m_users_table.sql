-- Create m_users table
CREATE TABLE IF NOT EXISTS public.m_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create an index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_m_users_email ON public.m_users(email);

-- Create an index on role for faster filtering
CREATE INDEX IF NOT EXISTS idx_m_users_role ON public.m_users(role);

-- Disable Row Level Security for custom auth
-- We'll handle authorization in the application layer
ALTER TABLE public.m_users DISABLE ROW LEVEL SECURITY;

-- Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to call the function
CREATE TRIGGER set_updated_at
    BEFORE UPDATE ON public.m_users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();
