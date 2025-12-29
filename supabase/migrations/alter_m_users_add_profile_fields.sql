-- Add profile_picture, status, and contact fields to m_users table

-- Add profile_picture column (URL to profile image)
alter table public.m_users
  add column profile_picture text;

-- Add status column (0=deleted, 1=active; default=1)
alter table public.m_users
  add column status integer default 1 check (status in (0, 1));

-- Add contact column (phone number)
alter table public.m_users
  add column contact text;

-- Add comments
comment on column public.m_users.profile_picture is 'URL to user profile picture';
comment on column public.m_users.status is 'User status: 0=deleted, 1=active';
comment on column public.m_users.contact is 'User contact/phone number';

-- Create index for status for faster queries
create index idx_m_users_status on public.m_users(status);
