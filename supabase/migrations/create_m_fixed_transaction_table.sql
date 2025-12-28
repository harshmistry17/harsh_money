-- Create m_fixed_transaction table for storing recurring transactions
create table public.m_fixed_transaction (
  id uuid not null default gen_random_uuid(),
  name text not null,
  amount numeric(15, 2) not null,
  account_id text not null,
  category text not null,
  transaction_type text not null check (transaction_type in ('income', 'spending', 'transfer')),
  transfer_account_id text null,
  recurrence text not null check (recurrence in ('daily', 'weekly', 'monthly', 'yearly')),
  next_due_date date not null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_fixed_transaction_pkey primary key (id)
) tablespace pg_default;

-- Create index on next_due_date for faster lookups
create index idx_m_fixed_transaction_next_due_date on public.m_fixed_transaction using btree (next_due_date);

-- Create index on recurrence for filtering
create index idx_m_fixed_transaction_recurrence on public.m_fixed_transaction using btree (recurrence);

-- Add comment
comment on table public.m_fixed_transaction is 'Stores recurring/fixed transactions';
