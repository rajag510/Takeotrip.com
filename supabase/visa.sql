-- Run in the Supabase SQL editor after creating a free project.
-- The anon key must not be able to read these tables or the bucket.
-- Takeotrip uses only the service role key, on the server.

create table if not exists public.visa_records (
  ref text primary key,
  record jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.visa_audit (
  id text primary key,
  at timestamptz not null,
  actor text not null,
  action text not null,
  ref text not null default ''
);

create table if not exists public.visa_sessions (
  hash text primary key,
  email text not null,
  exp bigint not null
);

alter table public.visa_records enable row level security;
alter table public.visa_audit enable row level security;
alter table public.visa_sessions enable row level security;

-- No policies for anon or authenticated. Service role bypasses RLS.

insert into storage.buckets (id, name, public)
values ('visa-documents', 'visa-documents', false)
on conflict (id) do update set public = false;

-- No storage policies. The service role uploads and reads objects.
