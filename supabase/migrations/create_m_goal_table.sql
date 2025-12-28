-- Create m_goal table for storing life goals and wishlists
create table public.m_goal (
  id uuid not null default gen_random_uuid(),
  type text not null check (type in ('goal', 'wishlist')),
  title text not null,
  value_cost numeric(15, 2),
  deadline date,
  remark text,
  dedication text,
  clarity integer check (clarity >= 0 and clarity <= 100),
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_goal_pkey primary key (id)
) tablespace pg_default;

-- Create index on type for filtering
create index idx_m_goal_type on public.m_goal using btree (type);

-- Create index on created_at for sorting
create index idx_m_goal_created_at on public.m_goal using btree (created_at desc);

-- Add comments
comment on table public.m_goal is 'Stores life goals and wishlists';
comment on column public.m_goal.type is 'Type of entry: goal or wishlist';
comment on column public.m_goal.value_cost is 'Value for goals or cost for wishlists';
comment on column public.m_goal.dedication is 'Dedication level for goals';
comment on column public.m_goal.clarity is 'Clarity percentage for goals (0-100)';
