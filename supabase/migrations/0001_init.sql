-- Reports are public by id; leads (email, company) live in a separate table so the
-- public report page can never leak them. Only the service role touches these tables.

create table if not exists public.reports (
  id text primary key check (id ~ '^[a-z0-9]{10}$'),
  workload jsonb not null,
  result jsonb not null,
  annual_savings numeric not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  report_id text references public.reports(id) on delete set null,
  email text not null,
  company text,
  role text,
  spend_band text,
  kind text not null default 'report' check (kind in ('report','price_alert','call')),
  created_at timestamptz not null default now()
);
create index if not exists leads_email_idx on public.leads (email);

create table if not exists public.llm_spend (
  day date primary key,
  usd numeric not null default 0
);

-- Atomic add so concurrent requests cannot both squeeze under the cap.
create or replace function public.add_llm_spend(p_day date, p_amount numeric)
returns numeric
language sql
as $$
  insert into public.llm_spend (day, usd) values (p_day, p_amount)
  on conflict (day) do update set usd = public.llm_spend.usd + excluded.usd
  returning usd;
$$;

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.llm_spend enable row level security;
-- No policies on purpose: anon and authenticated roles get no access.
-- The server uses the service role key, which bypasses RLS.
