-- =============================================================================
-- SunTrap AI — Supabase Postgres Schema (001_schema.sql)
-- Click Camp 17 (AI Track) · Sustainable Energy for the Future
--
-- Run this FIRST in Supabase Dashboard → SQL Editor.
-- All tables live in `public`, have RLS enabled, and follow least-privilege
-- policies using explicit `TO anon, authenticated` clauses (no auth.role()).
-- =============================================================================

-- Enable pgcrypto for gen_random_uuid() (usually already enabled on Supabase)
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. EGAT Verified Constants (from idea3-carbon-footprint.csv)
-- -----------------------------------------------------------------------------
create table if not exists public.egat_constants (
  key text primary key,
  value numeric(12, 4) not null,
  unit text not null,
  label text not null,
  source_file text not null default 'idea3-carbon-footprint.csv',
  updated_at timestamptz not null default now()
);

alter table public.egat_constants enable row level security;

drop policy if exists "Public read egat_constants" on public.egat_constants;
create policy "Public read egat_constants"
  on public.egat_constants
  for select
  to anon, authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 2. EGAT AC Wattage & CO2 Catalog (from idea3-carbon-footprint.csv)
-- -----------------------------------------------------------------------------
create table if not exists public.egat_ac_catalog (
  id uuid primary key default gen_random_uuid(),
  option_label text not null unique,
  btu integer not null check (btu > 0),
  watt numeric(10, 3) not null check (watt > 0),
  hours_per_day numeric(5, 2) not null check (hours_per_day between 0 and 24),
  kwh_per_year numeric(10, 2) not null check (kwh_per_year >= 0),
  co2_kg_per_year numeric(10, 2) not null check (co2_kg_per_year >= 0),
  source_file text not null default 'idea3-carbon-footprint.csv'
);

create index if not exists idx_egat_ac_catalog_btu
  on public.egat_ac_catalog (btu);

alter table public.egat_ac_catalog enable row level security;

drop policy if exists "Public read egat_ac_catalog" on public.egat_ac_catalog;
create policy "Public read egat_ac_catalog"
  on public.egat_ac_catalog
  for select
  to anon, authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 3. EGAT Label No. 5 AC Upgrade Models (from idea2-electricity-usage-agent.csv)
-- -----------------------------------------------------------------------------
create table if not exists public.egat_ac_upgrades (
  id uuid primary key default gen_random_uuid(),
  current_option text not null,
  label5_model text not null,
  watt_each numeric(10, 2) not null check (watt_each > 0),
  sample_count integer not null default 1 check (sample_count > 0),
  avg_kwh_year_now numeric(10, 2) not null check (avg_kwh_year_now >= 0),
  avg_kwh_year_saving numeric(10, 2) not null check (avg_kwh_year_saving >= 0),
  avg_baht_year_saving numeric(10, 2) not null check (avg_baht_year_saving >= 0),
  avg_co2_year_saving numeric(10, 2) not null check (avg_co2_year_saving >= 0),
  source_file text not null default 'idea2-electricity-usage-agent.csv',
  unique (current_option, label5_model)
);

alter table public.egat_ac_upgrades enable row level security;

drop policy if exists "Public read egat_ac_upgrades" on public.egat_ac_upgrades;
create policy "Public read egat_ac_upgrades"
  on public.egat_ac_upgrades
  for select
  to anon, authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 4. EGAT Knowledge Tips & Articles (from idea1-energy-saving-assistant.csv)
-- -----------------------------------------------------------------------------
create table if not exists public.egat_knowledge_tips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null,
  url text not null unique,
  topics text[] not null default '{}',
  source_file text not null default 'idea1-energy-saving-assistant.csv',
  created_at timestamptz not null default now()
);

create index if not exists idx_egat_knowledge_topics
  on public.egat_knowledge_tips using gin (topics);

alter table public.egat_knowledge_tips enable row level security;

drop policy if exists "Public read egat_knowledge_tips" on public.egat_knowledge_tips;
create policy "Public read egat_knowledge_tips"
  on public.egat_knowledge_tips
  for select
  to anon, authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 5. Saved & Shareable Room Simulations (for demo links & analytics)
--    Immutable anonymous snapshots: INSERT + SELECT allowed; no UPDATE/DELETE.
-- -----------------------------------------------------------------------------
create table if not exists public.room_simulations (
  id uuid primary key default gen_random_uuid(),
  share_code text not null unique,
  preset_id text not null,
  preset_name text not null,
  province_id text not null,
  area_sqm numeric(8, 2) not null check (area_sqm > 0 and area_sqm <= 5000),
  ac_count integer not null default 1 check (ac_count between 1 and 50),
  ac_btu integer not null check (ac_btu in (9000, 12000, 18000, 24000)),
  compass_deg numeric(5, 2) not null check (compass_deg >= 0 and compass_deg < 360),
  active_hour numeric(4, 2) not null check (active_hour >= 0 and active_hour <= 24),
  mitigations jsonb not null default '{}'::jsonb,
  peak_shaved_kw numeric(8, 3) not null default 0 check (peak_shaved_kw >= 0),
  kwh_saved_per_year numeric(10, 2) not null default 0 check (kwh_saved_per_year >= 0),
  thb_saved_per_year numeric(12, 2) not null default 0 check (thb_saved_per_year >= 0),
  co2_kg_saved_per_year numeric(12, 2) not null default 0 check (co2_kg_saved_per_year >= 0),
  weather_source text not null check (weather_source in ('open-meteo', 'offline-fallback')),
  created_at timestamptz not null default now()
);

create index if not exists idx_room_simulations_created_at
  on public.room_simulations (created_at desc);

create index if not exists idx_room_simulations_province
  on public.room_simulations (province_id);

alter table public.room_simulations enable row level security;

drop policy if exists "Public read shared simulations" on public.room_simulations;
create policy "Public read shared simulations"
  on public.room_simulations
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public create simulation snapshot" on public.room_simulations;
create policy "Public create simulation snapshot"
  on public.room_simulations
  for insert
  to anon, authenticated
  with check (char_length(share_code) between 6 and 24);

-- -----------------------------------------------------------------------------
-- 6. Optional Judge / User Feedback & Question Log (write-only for public)
-- -----------------------------------------------------------------------------
create table if not exists public.simulation_feedback (
  id uuid primary key default gen_random_uuid(),
  simulation_id uuid references public.room_simulations (id) on delete set null,
  rating integer check (rating is null or rating between 1 and 5),
  message text not null check (char_length(message) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists idx_simulation_feedback_sim_id
  on public.simulation_feedback (simulation_id);

alter table public.simulation_feedback enable row level security;

drop policy if exists "Public submit feedback" on public.simulation_feedback;
create policy "Public submit feedback"
  on public.simulation_feedback
  for insert
  to anon, authenticated
  with check (true);

-- -----------------------------------------------------------------------------
-- Explicit Grants for Supabase Data API (least privilege)
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.egat_constants to anon, authenticated;
grant select on public.egat_ac_catalog to anon, authenticated;
grant select on public.egat_ac_upgrades to anon, authenticated;
grant select on public.egat_knowledge_tips to anon, authenticated;

grant select, insert on public.room_simulations to anon, authenticated;
grant insert on public.simulation_feedback to anon, authenticated;
