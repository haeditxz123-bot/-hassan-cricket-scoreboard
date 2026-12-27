-- Run once in Supabase SQL Editor. Keeps the existing cricket_matches table compatible.
create table if not exists public.cricket_matches (
  match_id text primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.cricket_matches enable row level security;
-- Simple public demo policies: anyone with the site can read/write the single scoreboard.
-- For a public production broadcast, replace these with authenticated admin-only write policies.
drop policy if exists "public read scoreboard" on public.cricket_matches;
create policy "public read scoreboard" on public.cricket_matches for select to anon, authenticated using (true);
drop policy if exists "public insert scoreboard" on public.cricket_matches;
create policy "public insert scoreboard" on public.cricket_matches for insert to anon, authenticated with check (true);
drop policy if exists "public update scoreboard" on public.cricket_matches;
create policy "public update scoreboard" on public.cricket_matches for update to anon, authenticated using (true) with check (true);
do $$ begin
  alter publication supabase_realtime add table public.cricket_matches;
exception when duplicate_object then null;
end $$;
