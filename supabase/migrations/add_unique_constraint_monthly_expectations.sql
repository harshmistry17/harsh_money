-- Add unique constraint on m_monthly_expectations table for month, year, and user_id
-- This ensures each user can only have one record per month/year combination

-- First, drop existing constraint if it exists (month, year only)
-- Try both possible constraint names
DO $$
BEGIN
    -- Try dropping the original constraint name
    IF EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'm_monthly_expectations_month_year_unique'
    ) THEN
        ALTER TABLE public.m_monthly_expectations
        DROP CONSTRAINT m_monthly_expectations_month_year_unique;
    END IF;

    -- Also try the alternative name in case it was auto-generated
    IF EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'm_monthly_expectations_month_year_key'
    ) THEN
        ALTER TABLE public.m_monthly_expectations
        DROP CONSTRAINT m_monthly_expectations_month_year_key;
    END IF;
END $$;

-- Add new unique constraint including user_id
ALTER TABLE public.m_monthly_expectations
ADD CONSTRAINT m_monthly_expectations_month_year_user_id_key
UNIQUE (month, year, user_id);

-- Add comment
COMMENT ON CONSTRAINT m_monthly_expectations_month_year_user_id_key
ON public.m_monthly_expectations
IS 'Ensures each user can only have one expectation record per month/year';
