-- Create m_transaction table for storing daily transactions
create table public.m_transaction (
  id uuid not null default gen_random_uuid(),
  date date not null,
  transaction_data jsonb not null default '[]'::jsonb,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_transaction_pkey primary key (id),
  constraint m_transaction_date_unique unique (date)
) tablespace pg_default;

-- Create index on date for faster lookups
create index idx_m_transaction_date on public.m_transaction using btree (date);

-- Add comment
comment on table public.m_transaction is 'Stores daily transactions as JSON objects';
