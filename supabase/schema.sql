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
-- changes a row (this is what makes multi-device sync work). Wrapped in
-- a check so re-running this file doesn't error on tables already added.
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'units') then
    alter publication supabase_realtime add table units;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'transactions') then
    alter publication supabase_realtime add table transactions;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'queue') then
    alter publication supabase_realtime add table queue;
  end if;
end $$;

-- ══════════════════════════════════════════════════════════════════
-- Migration: Fleet & maintenance management
-- (added after the initial schema — re-run this whole file any time,
-- it's safe: existing tables/columns are skipped, not duplicated)
-- ══════════════════════════════════════════════════════════════════

alter table units add column if not exists next_service_due date;

create table if not exists service_logs (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid references units(id) on delete cascade,
  unit_name text not null,
  service_date date not null default current_date,
  description text not null,
  cost numeric,
  created_at timestamptz not null default now()
);

create table if not exists accessories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quantity integer not null default 0,
  notes text,
  updated_at timestamptz not null default now()
);

alter table service_logs enable row level security;
alter table accessories enable row level security;

drop policy if exists "anon full access" on service_logs;
create policy "anon full access" on service_logs for all using (true) with check (true);

drop policy if exists "anon full access" on accessories;
create policy "anon full access" on accessories for all using (true) with check (true);

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'service_logs') then
    alter publication supabase_realtime add table service_logs;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'accessories') then
    alter publication supabase_realtime add table accessories;
  end if;
end $$;

-- ══════════════════════════════════════════════════════════════════
-- Migration: Online booking + real-time availability
-- (re-run this whole file any time — already-applied parts are skipped)
-- ══════════════════════════════════════════════════════════════════

-- Photos for the availability gallery. You add the actual image files
-- yourself (see public/atv-images/ in the project) — this column just
-- points each unit at its file.
alter table units add column if not exists image_url text;

-- Make sure there are 6 units (the booking gallery is built around 6
-- photo slots). Only adds units that don't already exist by name, so
-- this is safe even if you've renamed/removed the defaults.
insert into units (name, status)
select v.name, 'standby' from (values ('ATV 01'), ('ATV 02'), ('ATV 03'), ('ATV 04'), ('ATV 05'), ('ATV 06')) as v(name)
where not exists (select 1 from units u where u.name = v.name);

update units set image_url = '/atv-images/atv-01.jpg' where name = 'ATV 01' and image_url is null;
update units set image_url = '/atv-images/atv-02.jpg' where name = 'ATV 02' and image_url is null;
update units set image_url = '/atv-images/atv-03.jpg' where name = 'ATV 03' and image_url is null;
update units set image_url = '/atv-images/atv-04.jpg' where name = 'ATV 04' and image_url is null;
update units set image_url = '/atv-images/atv-05.jpg' where name = 'ATV 05' and image_url is null;
update units set image_url = '/atv-images/atv-06.jpg' where name = 'ATV 06' and image_url is null;

-- Needed for the EXCLUDE constraint below (lets a GiST index combine
-- plain equality on unit_id with range-overlap on time_range).
create extension if not exists btree_gist;

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references units(id) on delete cascade,
  unit_name text not null,
  customer_name text not null,
  customer_phone text not null,
  booking_date date not null,
  start_time time not null,
  duration_minutes integer not null,
  sessions integer not null,
  amount numeric not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz not null default now(),
  time_range tsrange generated always as (
    tsrange(
      (booking_date + start_time)::timestamp,
      (booking_date + start_time)::timestamp + make_interval(mins => duration_minutes)
    )
  ) stored
);

-- The actual "no double booking" guarantee: the database itself refuses
-- to store two active (pending/confirmed) bookings for the same unit
-- with overlapping time ranges — this holds even if two customers
-- submit at the exact same instant, which a plain "check then insert"
-- from the browser can't fully guarantee on its own.
alter table bookings drop constraint if exists no_overlapping_bookings;
alter table bookings add constraint no_overlapping_bookings
  exclude using gist (unit_id with =, time_range with &&)
  where (status in ('pending', 'confirmed'));

alter table bookings enable row level security;

-- TEMPORARY / same trust model as the other tables (see note near the
-- top of this file) — anon can read/write everything for now. Extra
-- consideration here: `bookings` holds customer phone numbers. Before a
-- real public launch, replace the permissive SELECT policy with a view
-- that exposes only unit_id/date/time/status for the public availability
-- check, and keep customer_name/customer_phone readable only by staff
-- (e.g. via a service-role backend function, not the anon key).
drop policy if exists "anon full access" on bookings;
create policy "anon full access" on bookings for all using (true) with check (true);

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'bookings') then
    alter publication supabase_realtime add table bookings;
  end if;
end $$;

-- ══════════════════════════════════════════════════════════════════
-- Migration: Cash/payment tracking + booking check-in
-- (re-run this whole file any time — already-applied parts are skipped)
-- ══════════════════════════════════════════════════════════════════

-- How a transaction (walk-in session OR a checked-in booking) got paid.
-- No payment gateway yet (see README), so this is just a manual note the
-- operator picks — 'cash' is the sensible default since that's the norm
-- until online payment exists.
alter table transactions add column if not exists payment_method text not null default 'cash';

-- Links a transaction back to the booking it came from, if any (null for
-- ordinary walk-in sessions). Lets you trace "this revenue came from an
-- online booking" without duplicating data.
alter table transactions add column if not exists booking_id uuid references bookings(id) on delete set null;

-- ══════════════════════════════════════════════════════════════════
-- Migration: CRM (customer profiles + rental history)
-- (re-run this whole file any time — already-applied parts are skipped)
-- ══════════════════════════════════════════════════════════════════

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text unique,
  notes text,
  created_at timestamptz not null default now()
);

-- Nullable on purpose: walk-in sessions only get linked to a customer if
-- the operator bothers to type a phone number (optional field); older
-- transactions from before this migration existed will just stay
-- unlinked — there's no reliable way to match them after the fact.
alter table transactions add column if not exists customer_id uuid references customers(id) on delete set null;
alter table bookings add column if not exists customer_id uuid references customers(id) on delete set null;

alter table customers enable row level security;
drop policy if exists "anon full access" on customers;
create policy "anon full access" on customers for all using (true) with check (true);

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'customers') then
    alter publication supabase_realtime add table customers;
  end if;
end $$;

-- Pre-aggregated per-customer numbers so the Customers page doesn't have
-- to pull every transaction and sum it client-side. security_invoker
-- means this view respects whoever's RLS is querying it (matters once
-- you tighten the permissive policies above).
drop view if exists customer_stats;
create view customer_stats with (security_invoker = true) as
select
  c.id,
  c.name,
  c.phone,
  c.notes,
  c.created_at,
  count(t.id) as total_visits,
  coalesce(sum(t.amount), 0) as total_spent,
  max(t.start_time) as last_visit
from customers c
left join transactions t on t.customer_id = c.id
group by c.id;
