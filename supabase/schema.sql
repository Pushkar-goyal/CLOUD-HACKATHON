create extension if not exists pgcrypto;
create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  application_name text not null check (length(application_name) between 1 and 120),
  workload jsonb not null,
  recommendation jsonb not null,
  cost_breakdown jsonb not null,
  scaling_results jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists scenarios_created_at_idx on public.scenarios (created_at desc);
create index if not exists scenarios_application_name_idx on public.scenarios using gin (to_tsvector('simple', application_name));
alter table public.scenarios enable row level security;
-- Access is performed by server handlers using SUPABASE_SERVICE_ROLE_KEY. Never expose that key to browsers.

