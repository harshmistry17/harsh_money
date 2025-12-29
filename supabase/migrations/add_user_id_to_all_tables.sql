-- Add user_id to all tables for multi-user support

-- Add user_id to m_account
alter table public.m_account
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_transaction
alter table public.m_transaction
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_template
alter table public.m_template
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_fixed_transaction
alter table public.m_fixed_transaction
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_projects_management
alter table public.m_projects_management
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_monthly_expectations
alter table public.m_monthly_expectations
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_notes
alter table public.m_notes
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add user_id to m_goal
alter table public.m_goal
  add column user_id uuid references public.m_users(id) on delete cascade;

-- Add comments
comment on column public.m_account.user_id is 'Reference to the user who owns this account';
comment on column public.m_transaction.user_id is 'Reference to the user who owns this transaction';
comment on column public.m_template.user_id is 'Reference to the user who owns this template';
comment on column public.m_fixed_transaction.user_id is 'Reference to the user who owns this fixed transaction';
comment on column public.m_projects_management.user_id is 'Reference to the user who owns this project';
comment on column public.m_monthly_expectations.user_id is 'Reference to the user who owns this monthly expectation';
comment on column public.m_notes.user_id is 'Reference to the user who owns this note';
comment on column public.m_goal.user_id is 'Reference to the user who owns this goal';

-- Create indexes for better query performance
create index idx_m_account_user_id on public.m_account(user_id);
create index idx_m_transaction_user_id on public.m_transaction(user_id);
create index idx_m_template_user_id on public.m_template(user_id);
create index idx_m_fixed_transaction_user_id on public.m_fixed_transaction(user_id);
create index idx_m_projects_management_user_id on public.m_projects_management(user_id);
create index idx_m_monthly_expectations_user_id on public.m_monthly_expectations(user_id);
create index idx_m_notes_user_id on public.m_notes(user_id);
create index idx_m_goal_user_id on public.m_goal(user_id);
