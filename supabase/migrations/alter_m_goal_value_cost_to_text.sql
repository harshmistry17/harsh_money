-- Alter m_goal table to change value_cost from numeric to text
alter table public.m_goal
  alter column value_cost type text using value_cost::text;

-- Update comment
comment on column public.m_goal.value_cost is 'Value for goals or cost for wishlists (stored as text)';
