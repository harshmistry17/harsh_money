-- Fix Monthly Expectations Constraints
-- Make user_id NOT NULL to ensure all records are properly associated with a user

-- Make user_id NOT NULL
ALTER TABLE public.m_monthly_expectations
ALTER COLUMN user_id SET NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN public.m_monthly_expectations.user_id
IS 'User who owns this expectation record (required)';
