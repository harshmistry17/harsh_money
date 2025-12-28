-- Drop the existing m_users table and recreate it without auth.users dependency
DROP TABLE IF EXISTS public.m_users CASCADE;

-- Create m_users table with NO dependency on auth.users
CREATE TABLE public.m_users (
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

-- Create indexes
CREATE INDEX idx_m_users_email ON public.m_users(email);
CREATE INDEX idx_m_users_role ON public.m_users(role);

-- Disable RLS (we handle auth in application layer)
ALTER TABLE public.m_users DISABLE ROW LEVEL SECURITY;

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.m_users
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();
