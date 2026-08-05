-- Adventure ATV dashboard — Supabase schema
-- Run this once in your Supabase project's SQL editor (Dashboard → SQL Editor → New query).
-- Safe to re-run: uses IF NOT EXISTS / guarded inserts.

create table if not exists units (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'standby' check (status in ('standby', 'renting', 'maintenance')),
  session_customer_name text,
  session_sessions integer,
  session_start_time timestamptz,
  session_end_time timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references units(id) on delete set null,
  unit_name text not null,
  customer_name text not null,
  sessions integer not null,
  amount numeric not null,
  start_time timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists queue (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  added_time timestamptz not null default now()
);

-- Seed two default units, but only the first time (won't duplicate on re-run).
insert into units (name, status)
select * from (values ('ATV 01', 'standby'), ('ATV 02', 'standby')) as v(name, status)
where not exists (select 1 from units);

-- ── Row Level Security ──────────────────────────────────────────────
-- TEMPORARY / internal-only setup: the dashboard has no customer-facing
-- login yet, so every request uses the public "anon" key. These policies
-- allow that anon key full read/write access to all three tables.
--
-- This is fine ONLY while the dashboard link is shared with trusted staff
-- only (nobody public has it). Once online booking is added (customers
-- hitting this from a public page), these policies need to be replaced
-- with scoped ones — e.g. customers can INSERT a booking row and SELECT
-- availability, but not UPDATE/DELETE other people's rows, and only
-- authenticated staff can change unit status. Don't reuse these policies
-- once there is a public-facing form.

alter table units enable row level security;
alter table transactions enable row level security;
alter table queue enable row level security;

drop policy if exists "anon full access" on units;
create policy "anon full access" on units for all using (true) with check (true);

drop policy if exists "anon full access" on transactions;
create policy "anon full access" on transactions for all using (true) with check (true);

drop policy if exists "anon full access" on queue;
create policy "anon full access" on queue for all using (true) with check (true);

-- ── Realtime ─────────────────────────────────────────────────────────
-- Lets every connected device receive live updates when any device
-- changes a row (this is what makes multi-device sync work).
alter publication supabase_realtime add table units, transactions, queue;
