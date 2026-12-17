-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- One private row per user holding their goals, habits and check-ins.

create table if not exists public.habit_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.habit_data enable row level security;

-- Each person can only see and change their own row.
drop policy if exists "own row: select" on public.habit_data;
drop policy if exists "own row: insert" on public.habit_data;
drop policy if exists "own row: update" on public.habit_data;
drop policy if exists "own row: delete" on public.habit_data;

create policy "own row: select" on public.habit_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "own row: insert" on public.habit_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own row: update" on public.habit_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own row: delete" on public.habit_data for delete to authenticated using ((select auth.uid()) = user_id);

-- Newer Supabase projects don't expose new tables to the app automatically.
-- Signed-in users need table access (RLS above still limits them to their own row).
grant select, insert, update, delete on table public.habit_data to authenticated;
revoke all on table public.habit_data from anon;
