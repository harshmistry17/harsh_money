-- Create m_notes table for storing user notes
create table public.m_notes (
  id uuid not null default gen_random_uuid(),
  title text not null,
  description text,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint m_notes_pkey primary key (id)
) tablespace pg_default;

-- Create index on created_at for sorting
create index idx_m_notes_created_at on public.m_notes using btree (created_at desc);

-- Add comment
comment on table public.m_notes is 'Stores user notes with title and description';
