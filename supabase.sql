-- Run this in Supabase SQL Editor for the realtime shared scoreboard.
create table if not exists public.cricket_matches (
  match_id text primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.cricket_matches enable row level security;

-- Basic public demo policy: anyone with the public site can read/write this match.
-- For a private production broadcast, replace with authenticated admin policies.
drop policy if exists "public read scoreboard" on public.cricket_matches;
create policy "public read scoreboard" on public.cricket_matches
for select to anon, authenticated using (true);

drop policy if exists "public insert scoreboard" on public.cricket_matches;
create policy "public insert scoreboard" on public.cricket_matches
for insert to anon, authenticated with check (true);

drop policy if exists "public update scoreboard" on public.cricket_matches;
create policy "public update scoreboard" on public.cricket_matches
for update to anon, authenticated using (true) with check (true);

alter publication supabase_realtime add table public.cricket_matches;
