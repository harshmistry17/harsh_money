-- Add new fields to m_monthly_expectations table for balance tracking
ALTER TABLE public.m_monthly_expectations
  ADD COLUMN previous_month_closing_balance numeric(15, 2) DEFAULT 0,
  ADD COLUMN previous_month_closing_balance_with_freelancing numeric(15, 2) DEFAULT 0,
  ADD COLUMN balance_after_spending numeric(15, 2) DEFAULT 0,
  ADD COLUMN balance_with_freelancing numeric(15, 2) DEFAULT 0,
  ADD COLUMN predicted_balance_after_spending numeric(15, 2) DEFAULT 0,
  ADD COLUMN predicted_balance_with_freelancing numeric(15, 2) DEFAULT 0,
  ADD COLUMN total_spending numeric(15, 2) DEFAULT 0,
  ADD COLUMN is_future_month boolean DEFAULT false;

-- Add comment to explain the new fields
COMMENT ON COLUMN public.m_monthly_expectations.previous_month_closing_balance IS 'Closing balance from previous month (salary only)';
COMMENT ON COLUMN public.m_monthly_expectations.previous_month_closing_balance_with_freelancing IS 'Closing balance from previous month (with freelancing)';
COMMENT ON COLUMN public.m_monthly_expectations.balance_after_spending IS 'Actual or predicted balance after spending (salary only)';
COMMENT ON COLUMN public.m_monthly_expectations.balance_with_freelancing IS 'Actual or predicted balance with freelancing';
COMMENT ON COLUMN public.m_monthly_expectations.predicted_balance_after_spending IS 'Predicted balance for comparison (salary only)';
COMMENT ON COLUMN public.m_monthly_expectations.predicted_balance_with_freelancing IS 'Predicted balance for comparison (with freelancing)';
COMMENT ON COLUMN public.m_monthly_expectations.total_spending IS 'Total actual spending for the month';
COMMENT ON COLUMN public.m_monthly_expectations.is_future_month IS 'Whether this is a future month or current/past';
