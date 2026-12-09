-- DrugIntel USA Phase 1 schema
-- Apply in the Supabase SQL editor. Public read is allowed so anonymous search works.
-- Auth users live in auth.users (managed by Supabase). Do not block reads on login.

create extension if not exists pg_trgm;

create table if not exists public.drugs (
  id text primary key,
  set_id text unique,
  brand_names text[] not null default '{}',
  generic_names text[] not null default '{}',
  substance_names text[] not null default '{}',
  manufacturer_names text[] not null default '{}',
  product_ndcs text[] not null default '{}',
  routes text[] not null default '{}',
  dosage_forms text[] not null default '{}',
  application_numbers text[] not null default '{}',
  product_type text,
  updated_at timestamptz not null default now()
);

create table if not exists public.labels (
  id uuid primary key default gen_random_uuid(),
  drug_id text not null references public.drugs(id) on delete cascade,
  set_id text,
  indications_and_usage text,
  warnings text,
  boxed_warning text,
  dosage_and_administration text,
  adverse_reactions text,
  contraindications text,
  drug_interactions text,
  description text,
  effective_time text,
  raw jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.shortages (
  id text primary key,
  drug_id text references public.drugs(id) on delete set null,
  generic_name text,
  brand_name text,
  status text,
  shortage_reason text,
  related_info text,
  update_date date,
  raw jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.recalls (
  id text primary key,
  drug_id text references public.drugs(id) on delete set null,
  recall_number text unique,
  status text,
  classification text,
  product_description text,
  reason_for_recall text,
  recalling_firm text,
  report_date date,
  raw jsonb,
  updated_at timestamptz not null default now()
);

alter table public.drugs
  add column if not exists search_tsv tsvector
  generated always as (
    to_tsvector(
      'english',
      coalesce(array_to_string(brand_names, ' '), '') || ' ' ||
      coalesce(array_to_string(generic_names, ' '), '') || ' ' ||
      coalesce(array_to_string(substance_names, ' '), '') || ' ' ||
      coalesce(array_to_string(manufacturer_names, ' '), '') || ' ' ||
      coalesce(array_to_string(product_ndcs, ' '), '')
    )
  ) stored;

create index if not exists drugs_search_tsv_idx on public.drugs using gin (search_tsv);
create index if not exists drugs_brand_trgm_idx on public.drugs using gin ((array_to_string(brand_names, ' ')) gin_trgm_ops);
create index if not exists drugs_generic_trgm_idx on public.drugs using gin ((array_to_string(generic_names, ' ')) gin_trgm_ops);
create index if not exists labels_drug_id_idx on public.labels (drug_id);
create index if not exists shortages_drug_id_idx on public.shortages (drug_id);
create index if not exists recalls_drug_id_idx on public.recalls (drug_id);

alter table public.drugs enable row level security;
alter table public.labels enable row level security;
alter table public.shortages enable row level security;
alter table public.recalls enable row level security;

drop policy if exists "public read drugs" on public.drugs;
create policy "public read drugs" on public.drugs for select using (true);

drop policy if exists "public read labels" on public.labels;
create policy "public read labels" on public.labels for select using (true);

drop policy if exists "public read shortages" on public.shortages;
create policy "public read shortages" on public.shortages for select using (true);

drop policy if exists "public read recalls" on public.recalls;
create policy "public read recalls" on public.recalls for select using (true);

-- Writes go through the service role used by GitHub Actions ingest.
-- Configure Auth providers in the Supabase dashboard: Email, Google, GitHub.
-- Redirect URL for local/Vercel: {origin}/auth/callback
