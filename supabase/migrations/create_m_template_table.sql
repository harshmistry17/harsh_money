-- Create m_template table for storing transaction templates
create table public.m_template (
  id uuid not null default gen_random_uuid(),
  template_id text not null,
  template_name text not null,
  account_id text not null,
  category text not null,
  name text not null,
  amount numeric(15, 2) not null,
  transaction_type text not null check (transaction_type in ('income', 'spending', 'transfer')),
  transfer_account_id text null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_template_pkey primary key (id),
  constraint m_template_template_id_unique unique (template_id)
) tablespace pg_default;

-- Create index on template_id for faster lookups
create index idx_m_template_template_id on public.m_template using btree (template_id);

-- Add comment
comment on table public.m_template is 'Stores transaction templates for quick entry';
