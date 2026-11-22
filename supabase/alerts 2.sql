-- Fare alerts. Run in the Supabase SQL editor.
-- The anon key cannot read this table. The server uses the service role, which bypasses RLS.

create table if not exists public.fare_alerts (
  id text primary key,
  email text not null,
  origin text not null,
  destination text not null,
  month text,
  target_price integer,
  currency text not null default 'INR',
  status text not null,
  confirm_hash text not null,
  unsub_hash text not null,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  last_notified_at timestamptz,
  last_price integer
);

alter table public.fare_alerts enable row level security;
