-- Create m_monthly_expectations table for storing monthly financial expectations
create table public.m_monthly_expectations (
  id uuid not null default gen_random_uuid(),
  month integer not null check (month >= 1 and month <= 12),
  year integer not null,
  expected_salary numeric(15, 2) not null default 0,
  expected_freelancing numeric(15, 2) not null default 0,
  expected_spending numeric(15, 2) not null default 0,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_monthly_expectations_pkey primary key (id),
  constraint m_monthly_expectations_month_year_unique unique (month, year)
) tablespace pg_default;

-- Create index on month and year for faster lookups
create index idx_m_monthly_expectations_month_year on public.m_monthly_expectations using btree (year desc, month desc);

-- Add comment
comment on table public.m_monthly_expectations is 'Stores monthly financial expectations for salary, freelancing, and spending';
