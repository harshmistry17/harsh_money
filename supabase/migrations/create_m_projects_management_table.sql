-- Create m_projects_management table for storing projects
create table public.m_projects_management (
  id uuid not null default gen_random_uuid(),
  project_name text not null,
  description text not null,
  reference_links jsonb not null default '[]'::jsonb,
  start_date date null,
  end_date date null,
  status text not null check (status in ('listed', 'inprogress', 'completed', 'live', 'archive', 'paused', 'discarded')),
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_projects_management_pkey primary key (id)
) tablespace pg_default;

-- Create index on status for filtering
create index idx_m_projects_management_status on public.m_projects_management using btree (status);

-- Create index on created_at for sorting
create index idx_m_projects_management_created_at on public.m_projects_management using btree (created_at);

-- Add comment
comment on table public.m_projects_management is 'Stores project management data';
