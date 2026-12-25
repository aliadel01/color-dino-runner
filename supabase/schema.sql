-- Desert Run analytics schema.
-- Run this once in Supabase -> SQL Editor.
-- The game inserts rows with the publishable (anon) key; nobody can read them with it.

create table if not exists public.runs (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  device_id   uuid not null,
  run_id      uuid not null,
  score       int not null check (score between 0 and 100000),
  cause       text check (cause is null or char_length(cause) <= 64),
  world       int check (world is null or world >= 0),
  duration_s  int check (duration_s is null or duration_s >= 0),
  continues   int not null default 0 check (continues between 0 and 9)
);

-- If the table was created from an older version without the continues column:
alter table public.runs add column if not exists continues int not null default 0;

create index if not exists runs_device_run_idx on public.runs (device_id, run_id);
create index if not exists runs_created_idx on public.runs (created_at);
create index if not exists runs_cause_idx on public.runs (cause);

alter table public.runs enable row level security;

-- RLS has no SELECT / UPDATE / DELETE policy, so anon can only insert.
grant usage on schema public to anon;
grant insert on table public.runs to anon;

drop policy if exists "anon can insert runs" on public.runs;
create policy "anon can insert runs" on public.runs
  for insert to anon with check (true);

-- One row per run: its final crash (highest score) plus how many crashes it had.
-- For the SQL Editor / dashboard only. anon has no access to this view.
create or replace view public.run_summary
with (security_invoker = true) as
select distinct on (device_id, run_id)
  device_id,
  run_id,
  score as final_score,
  cause as final_cause,
  world as max_world,
  duration_s,
  continues,
  created_at as last_crash_at,
  crashes
from (
  select r.*, count(*) over (partition by r.device_id, r.run_id) as crashes
  from public.runs r
) s
order by device_id, run_id, score desc, created_at desc;

revoke all on table public.run_summary from anon, authenticated;
grant select on table public.run_summary to service_role;
